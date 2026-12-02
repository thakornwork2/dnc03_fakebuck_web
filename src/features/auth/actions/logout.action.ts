"use server";

import { redirect } from "next/navigation";
import { clearAccessToken } from "@/lib/session";

/**
 * Signs out by deleting the access token cookie, then goes to /login.
 *
 * The API has no logout endpoint (tokens are stateless JWTs), so the token
 * itself stays valid until it expires; this browser just no longer has it.
 */
export async function logoutAction(): Promise<void> {
  await clearAccessToken();
  redirect("/login");
}
