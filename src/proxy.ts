import { type NextRequest, NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/session-cookie";

/** Pages for signed-out users. Every other page needs a signed-in user. */
const AUTH_ROUTES = ["/login", "/register"];

/**
 * Optimistic auth check: only looks at whether the access token cookie
 * exists, without verifying the token (the web app has no JWT secret).
 * The cookie expires together with the token, so its presence means the
 * token has not expired. The real check is the API's AuthGuard.
 */
export function proxy(request: NextRequest) {
  // Only redirect page loads and navigations. Server Actions are POSTs to the
  // page's route and must not be redirected here; each action and the API
  // check the user themselves.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const signedIn = request.cookies.has(ACCESS_TOKEN_COOKIE);
  const isAuthRoute = AUTH_ROUTES.includes(request.nextUrl.pathname);

  if (!signedIn && !isAuthRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (signedIn && isAuthRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next's static files and images, and any file with an extension
  // (e.g. favicon.ico, files in public/).
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
