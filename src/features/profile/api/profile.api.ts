import "server-only";

import type { PublicUser } from "@/features/auth/api/auth.api";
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

/** Uploads go through the API to Cloudinary, so allow more than the default 10 s. */
const UPLOAD_TIMEOUT_MS = 30_000;

/**
 * PUT /users/me/profile-image or /users/me/cover-image as multipart, with the
 * image in field `file` (the API's field name).
 * @returns the signed-in user with the new picture URL.
 * @throws ApiError, e.g. VALIDATION_ERROR (400), UNAUTHORIZED (401), a 413
 * for a file over 5 MB, or IMAGE_UPLOAD_FAILED (502).
 */
async function uploadImage(path: string, image: File): Promise<PublicUser> {
  const body = new FormData();
  body.append("file", image);
  const res = await api.put<ApiSuccess<PublicUser>>(path, body, {
    // The instance default is JSON, which would make axios turn the FormData
    // into JSON. With multipart, axios adds the boundary itself.
    headers: { "Content-Type": "multipart/form-data" },
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return res.data.data;
}

/** Replace the signed-in user's profile picture. See uploadImage. */
export function uploadProfileImage(image: File): Promise<PublicUser> {
  return uploadImage("/users/me/profile-image", image);
}

/** Replace the signed-in user's cover picture. See uploadImage. */
export function uploadCoverImage(image: File): Promise<PublicUser> {
  return uploadImage("/users/me/cover-image", image);
}
