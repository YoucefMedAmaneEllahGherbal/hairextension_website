import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_DURATION,
  signAdminToken,
  verifyAdminToken,
  AdminTokenPayload,
} from "./jwt";
import { checkRateLimit, redis } from "../rate-limit";

// Dummy hash for constant-time comparison when email does not exist
// Generated with bcrypt.hashSync("dummy_password_constant_time", 12)
const DUMMY_HASH = "$2b$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

/**
 * Verifies rate limiting for admin login.
 * Limit: 5 attempts per 15 minutes per IP + email.
 */
export async function checkLoginRateLimit(ip: string, email: string): Promise<{
  allowed: boolean;
  remainingAttempts: number;
}> {
  const key = `${ip.toLowerCase()}:${email.trim().toLowerCase()}`;
  const res = await checkRateLimit(key, 5, 15 * 60_000, "admin-login");
  return {
    allowed: res.success,
    remainingAttempts: res.remaining,
  };
}

/**
 * Resets the login attempt counter upon successful login
 */
export async function resetLoginRateLimit(ip: string, email: string): Promise<void> {
  const key = `${ip.toLowerCase()}:${email.trim().toLowerCase()}`;
  if (redis) {
    try {
      await redis.del(`@hair-store:admin-login:${key}`);
    } catch {
      // Ignore Redis delete error on reset
    }
  }
}

/**
 * Constant-time credential verification (prevents user enumeration & timing attacks)
 */
export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    mustChangePassword: boolean;
  };
}> {
  const user = await prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  // Constant-time comparison when the email does not exist
  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    return { success: false };
  }

  // Some legacy rows (e.g. inserted manually via SQL) store the password in plain
  // text; bcrypt.compare() can never match those. Detect that case, compare, and
  // transparently upgrade the row to a bcrypt hash on success.
  const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user.password);
  let passwordValid = false;

  if (isBcryptHash) {
    passwordValid = await bcrypt.compare(password, user.password);
  } else {
    passwordValid = password.length > 0 && user.password === password;
    if (passwordValid) {
      try {
        await prisma.adminUser.update({
          where: { id: user.id },
          data: { password: await bcrypt.hash(password, 12) },
        });
      } catch {
        // Non-blocking: the user can still sign in; the hash is upgraded next time
      }
    }
  }

  if (!passwordValid) {
    return { success: false };
  }

  return {
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

/**
 * Sets the admin session cookie on the current response
 */
export async function setAdminSessionCookie(payload: {
  userId: string;
  email: string;
  name: string;
  mustChangePassword: boolean;
}): Promise<string> {
  const token = await signAdminToken(payload);
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_DURATION,
  });

  return token;
}

/**
 * Clears the admin session cookie
 */
export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Retrieves the current admin session, validating both the JWT and user record in Supabase
 */
export async function getAdminSession(): Promise<AdminTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = await verifyAdminToken(token);
  if (!verified) return null;

  // Double check in database to ensure user still exists and status is up to date
  const dbUser = await prisma.adminUser.findUnique({
    where: { id: verified.sub },
    select: { id: true, email: true, name: true, mustChangePassword: true },
  });

  if (!dbUser) return null;

  return {
    sub: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    mustChangePassword: dbUser.mustChangePassword,
  };
}

/**
 * Asserts the caller has an active admin session.
 * In Server Components: redirects to /admin/login if unauthenticated.
 * If mustChangePassword is true, redirects to /admin/changer-mot-de-passe.
 */
export async function requireAdminSession(options?: {
  allowMustChangePassword?: boolean;
}): Promise<AdminTokenPayload> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (session.mustChangePassword && !options?.allowMustChangePassword) {
    redirect("/admin/changer-mot-de-passe");
  }

  return session;
}
