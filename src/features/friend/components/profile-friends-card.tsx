import Link from "next/link";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { profileName } from "@/features/profile/format";
import { getFriendsOf } from "../queries/friend.query";
import { UserPhoto } from "./user-photo";

/** Like Facebook: a 3×3 grid of friends on the profile. */
const MAX_SHOWN = 9;

/** One third of the left column (40% of up to 1100px from lg). */
const PHOTO_SIZES = "(min-width: 1024px) 140px, 33vw";

/**
 * The "เพื่อน" card on any user's profile: the number of friends and the
 * newest ones. Loads its own data, so it must be inside <Suspense>
 * (see ProfileFriendsCardSkeleton).
 */
export async function ProfileFriendsCard({
  userId,
  isOwner,
}: {
  /** The profile's id as returned by the API. */
  userId: string;
  /** The owner gets a link to the full list (/friends/list). */
  isOwner: boolean;
}) {
  const friends = await getFriendsOf(userId);
  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-bold">เพื่อน</CardTitle>
        <CardDescription>{friends.length} คน</CardDescription>
        {isOwner && friends.length > 0 && (
          <CardAction>
            <Link href="/friends/list" className="text-primary hover:underline">
              ดูเพื่อนทั้งหมด
            </Link>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {friends.length === 0 ? (
          <p className="text-muted-foreground">ยังไม่มีเพื่อน</p>
        ) : (
          <ul className="grid grid-cols-3 gap-x-3 gap-y-4">
            {friends.slice(0, MAX_SHOWN).map(({ user }) => {
              const name = profileName(user);
              return (
                <li key={user.id}>
                  <Link
                    href={`/profile/${user.id}`}
                    className="group flex flex-col gap-1"
                  >
                    <UserPhoto
                      src={user.profileImageUrl}
                      alt=""
                      sizes={PHOTO_SIZES}
                      className="overflow-hidden rounded-lg"
                    />
                    <span className="line-clamp-2 text-sm font-semibold group-hover:underline">
                      {name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Same shape as the card while the friends load. */
export function ProfileFriendsCardSkeleton() {
  return (
    <Card className="w-full shadow-sm" aria-busy="true" aria-label="กำลังโหลด">
      <CardHeader>
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-12" />
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-x-3 gap-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
