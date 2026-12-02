import { AccountMenu } from "./account-menu";

/** Right side of the header. Only the account menu for now. */
export function HeaderActions() {
  return (
    <div className="flex items-center justify-end gap-2">
      <AccountMenu />
    </div>
  );
}
