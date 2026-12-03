import Link from "next/link";
import { profileName } from "@/features/profile/format";
import type { FriendshipStatus, UserSummary } from "../types";
import { FriendshipButtons } from "./friendship-buttons";
import { UserPhoto } from "./user-photo";

/** Matches the grid in FriendGrid: 2, 3 then 4 columns. */
const PHOTO_SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

/**
 * One person on the /friends pages: square photo, name (links to the
 * profile) and the same friend buttons as on a profile, for `status`.
 */
export function FriendCard({
  user,
  status,
}: {
  user: UserSummary;
  /** The relationship this list implies (incoming, sent or friends). */
  status: FriendshipStatus;
}) {
  const name = profileName(user);
  const href = `/profile/${user.id}`;
  return (
    <li className="flex flex-col overflow-hidden rounded-lg bg-card shadow-sm ring-1 ring-foreground/10">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <UserPhoto src={user.profileImageUrl} alt="" sizes={PHOTO_SIZES} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-3">
        <Link
          href={href}
          className="truncate text-[17px] font-semibold hover:underline"
        >
          {name}
        </Link>
        <FriendshipButtons
          userId={user.id}
          name={name}
          status={status}
          className="mt-auto flex-col"
        />
      </div>
    </li>
  );
}
