import { getCurrentUser } from "@/features/auth/queries/current-user.query";
import { getFriendsOf } from "../queries/friend.query";
import { FriendCard } from "./friend-card";
import { FriendGrid } from "./friend-grid";

/** /friends/list: my friends. Must be inside <Suspense>. */
export async function FriendListView() {
  const me = await getCurrentUser();
  const friends = await getFriendsOf(me.id);
  return (
    <FriendGrid title="เพื่อนทั้งหมด" count={friends.length} emptyText="ยังไม่มีเพื่อน">
      {friends.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="FRIENDS" />
      ))}
    </FriendGrid>
  );
}
