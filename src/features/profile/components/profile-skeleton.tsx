import { ProfileFriendsCardSkeleton } from "@/features/friend/components/profile-friends-card";

/** Grey shapes in the layout of ProfileView while the profile loads. */
export function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="กำลังโหลดโปรไฟล์">
      <section className="bg-card shadow-sm">
        <div className="mx-auto max-w-[1100px]">
          <div className="h-48 animate-pulse bg-secondary sm:h-80 md:rounded-b-lg lg:h-[400px]" />
          <div className="flex flex-col items-center gap-4 px-4 pb-8 md:flex-row md:items-end md:px-8">
            <div className="-mt-20 size-40 shrink-0 animate-pulse rounded-full bg-secondary ring-4 ring-card md:-mt-12 md:size-[168px]" />
            <div className="h-8 w-56 animate-pulse rounded-md bg-secondary md:mb-4" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] px-4 py-4 md:px-8">
        <div className="flex w-full flex-col gap-4 lg:w-[40%]">
          <div className="h-32 w-full animate-pulse rounded-xl bg-card shadow-sm" />
          <ProfileFriendsCardSkeleton />
        </div>
      </div>
    </div>
  );
}
