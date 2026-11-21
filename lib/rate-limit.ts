import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Production-ready rate limiter supporting Upstash Redis with in-memory fallback.
 *
 * When UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set (e.g. in Vercel),
 * distributed rate limiting is enforced across all serverless invocations.
 *
 * When absent (e.g. local dev, test environments), it seamlessly falls back to
 * an in-memory sliding-window limiter without crashing or blocking legitimate traffic.
 */

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetMs: number;
}

// ---------------------------------------------------------
// 1. Upstash Redis Client & Limiter Cache
// ---------------------------------------------------------
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis =
  redisUrl && redisToken
    ? new Redis({
        url: redisUrl,
        token: redisToken,
      })
    : null;

// Cache Ratelimit instances by config string to avoid reallocating
const upstashLimitersCache = new Map<string, Ratelimit>();

function getUpstashLimiter(prefix: string, limit: number, windowSeconds: number): Ratelimit | null {
  if (!redis) return null;

  const cacheKey = `${prefix}:${limit}:${windowSeconds}`;
  let limiter = upstashLimitersCache.get(cacheKey);

  if (!limiter) {
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s` as `${number} s`),
      analytics: false,
      prefix: `@hair-store:${prefix}`,
    });
    upstashLimitersCache.set(cacheKey, limiter);
  }

  return limiter;
}

// ---------------------------------------------------------
// 2. In-Memory Sliding Window Fallback
// ---------------------------------------------------------
interface RateLimitRecord {
  timestamps: number[];
}

const inMemoryMap = new Map<string, RateLimitRecord>();

// Clean up old entries every 5 minutes to prevent memory leaks in persistent runtimes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of inMemoryMap.entries()) {
      record.timestamps = record.timestamps.filter((ts) => now - ts < 15 * 60_000);
      if (record.timestamps.length === 0) {
        inMemoryMap.delete(key);
      }
    }
  }, 5 * 60_000).unref();
}

function checkInMemoryRateLimit(
  identifier: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const record = inMemoryMap.get(identifier) || { timestamps: [] };

  // Evict timestamps older than window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const resetMs = Math.max(0, oldest + windowMs - now);
    return {
      success: false,
      remaining: 0,
      resetMs,
    };
  }

  record.timestamps.push(now);
  inMemoryMap.set(identifier, record);

  return {
    success: true,
    remaining: limit - record.timestamps.length,
    resetMs: windowMs,
  };
}

// ---------------------------------------------------------
// 3. Unified checkRateLimit API
// ---------------------------------------------------------
/**
 * Checks rate limit for a given identifier (e.g. IP address, user ID, or composite key).
 *
 * @param identifier String identifying the client (e.g., client IP)
 * @param limit Maximum number of requests allowed in the window
 * @param windowMs Window duration in milliseconds (default: 60,000ms / 1 min)
 * @param prefix Namespace prefix for Redis keys (default: "generic")
 */
export async function checkRateLimit(
  identifier: string,
  limit: number = 5,
  windowMs: number = 60_000,
  prefix: string = "generic"
): Promise<RateLimitResult> {
  const windowSeconds = Math.max(1, Math.round(windowMs / 1000));

  if (redis) {
    try {
      const limiter = getUpstashLimiter(prefix, limit, windowSeconds);
      if (limiter) {
        const result = await limiter.limit(identifier);
        return {
          success: result.success,
          remaining: result.remaining,
          resetMs: Math.max(0, result.reset - Date.now()),
        };
      }
    } catch (err) {
      console.warn("Upstash rate limit call failed, falling back to in-memory:", err);
      // Fall through to in-memory fallback on network/Redis error
    }
  }

  return checkInMemoryRateLimit(`${prefix}:${identifier}`, limit, windowMs);
}
