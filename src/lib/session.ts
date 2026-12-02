import "server-only";

import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE } from "./session-cookie";

/**
 * Stores the access token in a cookie that expires together with the token.
 * httpOnly so browser JavaScript can never read it: only the Next server
 * (BFF) uses it when calling the API.
 * Only works in a Server Action or Route Handler.
 */
export async function setAccessToken(token: string, expiresIn: number) {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_TOKEN_COOKIE, token, {
    httpOnly: true,
    // Plain http on localhost would drop a secure cookie.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn,
  });
}

/**
 * Removes the access token cookie (sign out on this browser).
 * Only works in a Server Action or Route Handler.
 */
export async function clearAccessToken() {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
}
