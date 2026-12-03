import { getIncomingRequests } from "../queries/friend.query";
import { FriendCard } from "./friend-card";
import { FriendGrid } from "./friend-grid";

/** /friends: pending requests sent to me. Must be inside <Suspense>. */
export async function IncomingRequestsView() {
  const requests = await getIncomingRequests();
  return (
    <FriendGrid
      title="คำขอเป็นเพื่อน"
      count={requests.length}
      emptyText="ยังไม่มีคำขอเป็นเพื่อน"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="INCOMING_REQUEST" />
      ))}
    </FriendGrid>
  );
}
