import "server-only";

import { cache } from "react";
import { redirectIfUnauthenticated } from "@/lib/redirect-if-unauthenticated";
import { getMe, type PublicUser } from "../api/auth.api";

/**
 * The signed-in user, for Server Components (e.g. the account menu and the
 * profile page).
 *
 * - React `cache()`: every call in the same request shares one GET /auth/me.
 * - Never returns without a user: a 401 (no cookie, invalid or expired token)
 *   redirects to /api/session/expired, which deletes the cookie and goes to
 *   /login. Other errors (e.g. API down) are thrown for error.tsx.
 * - Reads cookies(), so with cacheComponents the calling component must be
 *   inside <Suspense>.
 */
export const getCurrentUser = cache(async (): Promise<PublicUser> => {
  try {
    return await getMe();
  } catch (error) {
    redirectIfUnauthenticated(error);
    throw error;
  }
});
