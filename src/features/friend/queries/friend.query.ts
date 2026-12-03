import "server-only";

import { cache } from "react";
import { redirectIfUnauthenticated } from "@/lib/redirect-if-unauthenticated";
import {
  getFriends,
  getFriendshipStatus,
  getIncomingFriendRequests,
  getOutgoingFriendRequests,
} from "../api/friend.api";

/**
 * Reads for Server Components. Each is cached per request (React `cache()`),
 * a 401 goes to /api/session/expired, and other errors are thrown for
 * error.tsx. They read cookies(), so callers must be inside <Suspense>.
 */
function withSession<Args extends unknown[], T>(
  read: (...args: Args) => Promise<T>,
): (...args: Args) => Promise<T> {
  return cache(async (...args: Args) => {
    try {
      return await read(...args);
    } catch (error) {
      redirectIfUnauthenticated(error);
      throw error;
    }
  });
}

/** My relationship with `userId`. Never call it with my own id (API 400). */
export const getFriendshipStatusFor = withSession(getFriendshipStatus);

/** Pending requests sent to me, newest first. */
export const getIncomingRequests = withSession(getIncomingFriendRequests);

/** Pending requests I sent, newest first. */
export const getOutgoingRequests = withSession(getOutgoingFriendRequests);

/** Friends of any user, newest friendship first. */
export const getFriendsOf = withSession(getFriends);
