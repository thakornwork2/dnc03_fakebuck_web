import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileSkeleton } from "@/features/profile/components/profile-skeleton";
import { UserProfile } from "@/features/profile/components/user-profile";

export const metadata: Metadata = {
  title: "โปรไฟล์ | Fakebuck",
};

/** A user's profile. The userId is only known at request time, so it streams. */
export default function ProfilePage({
  params,
}: PageProps<"/profile/[userId]">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <UserProfile userId={params.then((p) => p.userId)} />
    </Suspense>
  );
}
