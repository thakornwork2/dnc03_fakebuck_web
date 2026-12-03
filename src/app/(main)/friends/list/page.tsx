import type { Metadata } from "next";
import { Suspense } from "react";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { FriendListView } from "@/features/friend/components/friend-list-view";

export const metadata: Metadata = {
  title: "เพื่อนทั้งหมด | Fakebuck",
};

/** My friends. Reads the session, so it streams. */
export default function FriendListPage() {
  return (
    <Suspense fallback={<FriendGridSkeleton />}>
      <FriendListView />
    </Suspense>
  );
}
