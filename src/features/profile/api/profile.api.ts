import "server-only";

import { api, type ApiSuccess } from "@/lib/api";

/** A user's public profile from the API (no email). Dates are ISO strings. */
export interface UserProfile {
  id: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
}

/**
 * GET /users/:id (token from the cookie, see lib/api.ts).
 * @throws ApiError, e.g. USER_NOT_FOUND (404, also for a non-UUID id) or UNAUTHORIZED (401).
 */
export async function getUserProfile(userId: string): Promise<UserProfile> {
  const res = await api.get<ApiSuccess<UserProfile>>(
    `/users/${encodeURIComponent(userId)}`,
  );
  return res.data.data;
}
