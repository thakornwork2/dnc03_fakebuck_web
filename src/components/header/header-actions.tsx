import { Suspense } from "react";
import { getCurrentUser } from "@/features/auth/queries/current-user.query";
import { AccountMenu } from "./account-menu";

/** Right side of the header. Only the account menu for now. */
export function HeaderActions() {
  return (
    <div className="flex items-center justify-end gap-2">
      {/* getCurrentUser reads cookies(): with cacheComponents it must be
          inside <Suspense>. The rest of the header stays in the static shell. */}
      <Suspense fallback={<AccountMenuSkeleton />}>
        <CurrentUserAccountMenu />
      </Suspense>
    </div>
  );
}

/** Loads the signed-in user and passes only what the menu shows. */
async function CurrentUserAccountMenu() {
  const user = await getCurrentUser();
  return (
    <AccountMenu
      user={{
        id: user.id,
        // displayName is optional at register; the own email is a fallback
        // only the user sees.
        name: user.displayName ?? user.email,
        profileImageUrl: user.profileImageUrl,
      }}
    />
  );
}

/** Grey circle in place of the avatar button while the user loads. */
function AccountMenuSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="size-10 animate-pulse rounded-full bg-secondary"
    />
  );
}
