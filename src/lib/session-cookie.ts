/**
 * Name of the cookie that holds the API access token (JWT).
 *
 * Kept apart from session.ts (server-only, next/headers) so proxy.ts can
 * import it too.
 */
export const ACCESS_TOKEN_COOKIE = "access_token";
