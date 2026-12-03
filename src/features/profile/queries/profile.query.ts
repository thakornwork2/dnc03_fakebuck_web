import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api";
import { redirectIfUnauthenticated } from "@/lib/redirect-if-unauthenticated";
import { getUserProfile, type UserProfile } from "../api/profile.api";
import type { Profile } from "../types";

/** Shown when a user has no display name (other users never see the email). */
const FALLBACK_NAME = "ผู้ใช้ Fakebuck";

function toProfile(user: UserProfile): Profile {
  return {
    id: user.id,
    name: user.displayName ?? FALLBACK_NAME,
    bio: user.bio,
    profileImageUrl: user.profileImageUrl,
    coverImageUrl: user.coverImageUrl,
    createdAt: user.createdAt,
  };
}

/**
 * The profile of `userId`, for Server Components.
 *
 * - React `cache()`: one GET /users/:id per user per request.
 * - 404 (no such user, or a non-UUID id) → notFound().
 * - 401 → /api/session/expired (sign in again).
 * - Other errors are thrown for error.tsx.
 */
export const getProfile = cache(async (userId: string): Promise<Profile> => {
  try {
    return toProfile(await getUserProfile(userId));
  } catch (error) {
    redirectIfUnauthenticated(error);
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
});
