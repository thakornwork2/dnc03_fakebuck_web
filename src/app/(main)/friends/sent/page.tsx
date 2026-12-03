import type { Metadata } from "next";
import { Suspense } from "react";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { OutgoingRequestsView } from "@/features/friend/components/outgoing-requests-view";

export const metadata: Metadata = {
  title: "คำขอที่ส่งไป | Fakebuck",
};

/** Friend requests I sent. Reads the session, so it streams. */
export default function SentRequestsPage() {
  return (
    <Suspense fallback={<FriendGridSkeleton />}>
      <OutgoingRequestsView />
    </Suspense>
  );
}
