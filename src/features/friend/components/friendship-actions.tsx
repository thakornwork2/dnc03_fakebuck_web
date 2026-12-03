import { getFriendshipStatusFor } from "../queries/friend.query";
import { FriendshipButtons } from "./friendship-buttons";

/**
 * The friend buttons on another user's profile. Loads the status itself, so
 * it must be inside <Suspense> (see FriendshipActionsSkeleton). Never render
 * it on the signed-in user's own profile: the API answers 400 for yourself.
 */
export async function FriendshipActions({
  userId,
  name,
}: {
  /** The profile's id as returned by the API. */
  userId: string;
  name: string;
}) {
  const status = await getFriendshipStatusFor(userId);
  return <FriendshipButtons userId={userId} name={name} status={status} />;
}

/** Same size as one button while the status loads. */
export function FriendshipActionsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="กำลังโหลด"
      className="h-8 w-32 animate-pulse rounded-lg bg-secondary"
    />
  );
}
