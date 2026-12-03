import { getOutgoingRequests } from "../queries/friend.query";
import { FriendCard } from "./friend-card";
import { FriendGrid } from "./friend-grid";

/** /friends/sent: pending requests I sent. Must be inside <Suspense>. */
export async function OutgoingRequestsView() {
  const requests = await getOutgoingRequests();
  return (
    <FriendGrid
      title="คำขอที่ส่งไป"
      count={requests.length}
      emptyText="ยังไม่มีคำขอที่ส่งไป"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="OUTGOING_REQUEST" />
      ))}
    </FriendGrid>
  );
}
