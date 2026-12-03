import { FriendsNav } from "@/features/friend/components/friends-nav";

/** /friends pages: the friends menu on the left (on top on small screens). */
export default function FriendsLayout({ children }: LayoutProps<"/friends">) {
  return (
    <div className="md:grid md:min-h-[calc(100vh-3.5rem)] md:grid-cols-[280px_1fr]">
      <aside className="bg-card p-4 shadow-sm md:p-2 md:pt-4">
        <h1 className="mb-3 px-2 text-2xl font-bold">เพื่อน</h1>
        <FriendsNav />
      </aside>
      <div className="p-4 md:p-6">{children}</div>
    </div>
  );
}
