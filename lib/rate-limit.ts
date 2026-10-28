/**
 * In-memory sliding window rate limiter for checkout endpoints.
 *
 * Design choice:
 * Next.js server environments (Node.js runtime) can safely track IP request rates
 * within a memory Map without requiring an external Redis infrastructure for small-to-medium
 * traffic. It prevents automated bot spam and denial-of-inventory attacks by limiting each IP
 * to e.g. 5 checkout attempts per minute.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const ipMap = new Map<string, RateLimitRecord>();

// Clean up old entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of ipMap.entries()) {
      record.timestamps = record.timestamps.filter((ts) => now - ts < 60_000);
      if (record.timestamps.length === 0) {
        ipMap.delete(ip);
      }
    }
  }, 5 * 60_000).unref();
}

export function checkRateLimit(
  ip: string,
  limit: number = 5,
  windowMs: number = 60_000
): { success: boolean; remaining: number; resetMs: number } {
  const now = Date.now();
  const record = ipMap.get(ip) || { timestamps: [] };

  // Evict timestamps older than window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldest = record.timestamps[0];
    const resetMs = oldest + windowMs - now;
    return {
      success: false,
      remaining: 0,
      resetMs: Math.max(0, resetMs),
    };
  }

  record.timestamps.push(now);
  ipMap.set(ip, record);

  return {
    success: true,
    remaining: limit - record.timestamps.length,
    resetMs: windowMs,
  };
}
