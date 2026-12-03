import "server-only";

import { redirect } from "next/navigation";
import { ApiError } from "./api";

/** Route Handler that deletes the token cookie, then goes to /login. */
const SESSION_EXPIRED_PATH = "/api/session/expired";

/**
 * When `error` is a 401 from the API (no token, or invalid/expired), sends the
 * user to sign in again via /api/session/expired. Any other error returns, so
 * the caller decides what to do with it:
 *
 * ```ts
 * try {
 *   return await getMe();
 * } catch (error) {
 *   redirectIfUnauthenticated(error);
 *   throw error;
 * }
 * ```
 *
 * Works in Server Components, Server Actions and Route Handlers (redirect()
 * throws, so it must not be wrapped in another try/catch that swallows it).
 */
export function redirectIfUnauthenticated(error: unknown): void {
  if (error instanceof ApiError && error.status === 401) {
    redirect(SESSION_EXPIRED_PATH);
  }
}
