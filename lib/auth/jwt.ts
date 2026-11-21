import { SignJWT, jwtVerify } from "jose";

export interface AdminTokenPayload {
  sub: string;
  email: string;
  name: string;
  mustChangePassword: boolean;
  [key: string]: unknown;
}

const DEFAULT_SECRET = "hair-store-default-dev-secret-replace-in-production-min-32-chars";

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || DEFAULT_SECRET;
  if (process.env.NODE_ENV === "production" && secret === DEFAULT_SECRET) {
    console.warn("[SECURITY WARNING] AUTH_SECRET is not set in production! Using fallback secret.");
  }
  return new TextEncoder().encode(secret);
}

export const ADMIN_COOKIE_NAME = "admin_session";
export const ADMIN_SESSION_DURATION = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Signs a new admin session token with jose (HS256)
 */
export async function signAdminToken(payload: {
  userId: string;
  email: string;
  name: string;
  mustChangePassword: boolean;
}): Promise<string> {
  const secret = getJwtSecret();
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    mustChangePassword: payload.mustChangePassword,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/**
 * Verifies an admin session token with jose
 */
export async function verifyAdminToken(
  token: string
): Promise<AdminTokenPayload | null> {
  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret);
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      mustChangePassword: Boolean(payload.mustChangePassword),
    };
  } catch {
    return null;
  }
}
