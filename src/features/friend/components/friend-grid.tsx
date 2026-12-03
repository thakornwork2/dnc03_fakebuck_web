import type { ReactNode } from "react";

/**
 * A /friends page body: the heading with the count, then the cards, or a
 * message when there are none.
 */
export function FriendGrid({
  title,
  count,
  emptyText,
  children,
}: {
  title: string;
  count: number;
  emptyText: string;
  /** FriendCard items. */
  children: ReactNode;
}) {
  return (
    <section aria-label={title}>
      <h2 className="mb-4 text-xl font-bold">
        {title} ({count})
      </h2>
      {count === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {children}
        </ul>
      )}
    </section>
  );
}
