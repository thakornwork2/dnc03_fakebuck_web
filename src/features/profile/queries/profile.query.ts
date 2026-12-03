import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api";
import { redirectIfUnauthenticated } from "@/lib/redirect-if-unauthenticated";
import { getUserProfile, type UserProfile } from "../api/profile.api";
import { profileName } from "../format";
import type { Profile } from "../types";

function toProfile(user: UserProfile): Profile {
  return {
    id: user.id,
    name: profileName(user),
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
