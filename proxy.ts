import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "./lib/auth/jwt";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // We are only handling /admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const verified = token ? await verifyAdminToken(token) : null;

  // 1. If accessing /admin/login
  if (pathname === "/admin/login") {
    // If already logged in, redirect to dashboard or password change
    if (verified) {
      if (verified.mustChangePassword) {
        return NextResponse.redirect(new URL("/admin/changer-mot-de-passe", request.url));
      }
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  // 2. If unauthenticated, redirect to login
  if (!verified) {
    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("from", pathname);
    }
    const response = NextResponse.redirect(loginUrl);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  // 3. If must change password and accessing any other admin route
  if (verified.mustChangePassword && pathname !== "/admin/changer-mot-de-passe") {
    const redirectUrl = new URL("/admin/changer-mot-de-passe", request.url);
    const response = NextResponse.redirect(redirectUrl);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  // 4. Authenticated request - add noindex security header
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
