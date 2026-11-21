"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkLoginRateLimit,
  resetLoginRateLimit,
  verifyAdminCredentials,
  setAdminSessionCookie,
  clearAdminSessionCookie,
} from "@/lib/auth/admin";

export async function loginAdminAction(prevState: unknown, formData: FormData) {
  const email = (formData.get("email") as string) || "";
  const password = (formData.get("password") as string) || "";
  const callbackUrl = (formData.get("callbackUrl") as string) || "/admin";

  if (!email || !password) {
    return { error: "Veuillez renseigner votre email et votre mot de passe." };
  }

  // Extract client IP
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

  // Check rate limiting: 5 per 15 minutes per IP + email
  const rateLimit = await checkLoginRateLimit(ip, email);
  if (!rateLimit.allowed) {
    return {
      error:
        "Trop de tentatives infructueuses. Par mesure de sécurité, votre accès est bloqué pendant 15 minutes.",
    };
  }

  // Constant-time credential check (no user enumeration)
  const result = await verifyAdminCredentials(email, password);

  if (!result.success || !result.user) {
    return {
      error: "Identifiants incorrects",
    };
  }

  // Successful login -> reset rate limit counter
  await resetLoginRateLimit(ip, email);

  // Set httpOnly secure JWT session cookie
  await setAdminSessionCookie({
    userId: result.user.id,
    email: result.user.email,
    name: result.user.name,
    mustChangePassword: result.user.mustChangePassword,
  });

  // Redirect to password change if initial seed password, or requested destination
  if (result.user.mustChangePassword) {
    redirect("/admin/changer-mot-de-passe");
  }

  redirect(callbackUrl.startsWith("/admin") ? callbackUrl : "/admin");
}

export async function logoutAdminAction() {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}
