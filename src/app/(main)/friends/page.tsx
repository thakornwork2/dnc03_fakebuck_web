import type { Metadata } from "next";
import { Suspense } from "react";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { IncomingRequestsView } from "@/features/friend/components/incoming-requests-view";

export const metadata: Metadata = {
  title: "คำขอเป็นเพื่อน | Fakebuck",
};

/** Friend requests sent to me. Reads the session, so it streams. */
export default function FriendRequestsPage() {
  return (
    <Suspense fallback={<FriendGridSkeleton />}>
      <IncomingRequestsView />
    </Suspense>
  );
}
