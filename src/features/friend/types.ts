/**
 * The relationship with another user, seen from the signed-in user's side
 * (api/docs/friends/status.md).
 */
export type FriendshipStatus =
  "NONE" | "OUTGOING_REQUEST" | "INCOMING_REQUEST" | "FRIENDS";

/** The smallest user shape the API returns in lists. No email. */
export interface UserSummary {
  id: string;
  displayName: string | null;
  profileImageUrl: string | null;
}

/** One pending request in the incoming or outgoing list. */
export interface FriendRequestItem {
  /** The other user of the request. */
  user: UserSummary;
  /** ISO date. */
  requestedAt: string;
}

/** One friend in a friend list. */
export interface FriendItem {
  user: UserSummary;
  /** When the request was accepted, ISO date. */
  friendsSince: string;
}
