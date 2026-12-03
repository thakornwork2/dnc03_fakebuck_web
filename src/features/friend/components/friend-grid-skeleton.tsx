import { Skeleton } from "@/components/ui/skeleton";

/** Fallback of a /friends page while its list loads. */
export function FriendGridSkeleton() {
  return (
    <div aria-busy="true" aria-label="กำลังโหลด">
      <Skeleton className="mb-4 h-7 w-48" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-lg bg-card shadow-sm ring-1 ring-foreground/10"
          >
            <Skeleton className="aspect-square rounded-none" />
            <div className="flex flex-col gap-3 p-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
