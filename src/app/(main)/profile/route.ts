import { type NextRequest, NextResponse } from "next/server";
import { getMe } from "@/features/auth/api/auth.api";
import { ApiError } from "@/lib/api";
import { clearAccessToken } from "@/lib/session";

/**
 * GET /profile → /profile/<signed-in user's id>, so links to "my profile"
 * don't need to know the id.
 *
 * A Route Handler, not a page, so it can delete the cookie: when the API
 * rejects the token (401), the cookie is removed and the user signs in again.
 * Only a token the API already refused is removed.
 */
export async function GET(request: NextRequest) {
  try {
    // No cookie → no token sent → 401 below, same as a rejected token.
    const user = await getMe();
    return NextResponse.redirect(new URL(`/profile/${user.id}`, request.url));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await clearAccessToken();
      return NextResponse.redirect(new URL("/login", request.url));
    }
    throw error;
  }
}
