import { Suspense } from "react";
import {
  ProfileFriendsCard,
  ProfileFriendsCardSkeleton,
} from "@/features/friend/components/profile-friends-card";
import type { Profile } from "../types";
import { ProfileHeader } from "./profile-header";
import { ProfileIntro } from "./profile-intro";

/** A user's profile page: header on top, intro and friends cards below. */
export function ProfileView({
  profile,
  isOwner,
}: {
  profile: Profile;
  /** The signed-in user is looking at their own profile. */
  isOwner: boolean;
}) {
  return (
    <>
      <ProfileHeader
        id={profile.id}
        name={profile.name}
        profileImageUrl={profile.profileImageUrl}
        coverImageUrl={profile.coverImageUrl}
        isOwner={isOwner}
      />

      <div className="mx-auto max-w-[1100px] px-4 py-4 md:px-8">
        {/* Left column like Facebook; the right one is for posts later. */}
        <div className="flex w-full flex-col gap-4 lg:w-[40%]">
          <ProfileIntro bio={profile.bio} createdAt={profile.createdAt} />
          {/* Loads on its own so the rest of the profile does not wait. */}
          <Suspense fallback={<ProfileFriendsCardSkeleton />}>
            <ProfileFriendsCard userId={profile.id} isOwner={isOwner} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
