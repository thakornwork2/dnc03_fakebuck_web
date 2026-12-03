import { type NextRequest, NextResponse } from "next/server";
import { clearAccessToken } from "@/lib/session";

/**
 * GET /api/session/expired: deletes the access token cookie, then goes to
 * /login. For when the API rejects the token (401).
 *
 * A Route Handler because a Server Component can't delete cookies: a page
 * that gets a 401 calls `redirect("/api/session/expired")` instead.
 *
 * Note: it is a plain GET, so any link or <img> pointing here signs the user
 * out of this browser (logout CSRF). Low impact: only the cookie is removed.
 */
export async function GET(request: NextRequest) {
  await clearAccessToken();
  return NextResponse.redirect(new URL("/login", request.url));
}
