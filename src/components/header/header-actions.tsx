import { Bell, Grip, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";

const ICON_BUTTON_CLASS =
  "size-10 rounded-full [&_svg:not([class*='size-'])]:size-5";

/** Round buttons on the right of the header. Only the account menu works so far. */
export function HeaderActions() {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="secondary"
        size="icon"
        aria-label="เมนู"
        // Hidden on the narrowest screens so the header fits in one row.
        className={cn(ICON_BUTTON_CLASS, "hidden sm:inline-flex")}
      >
        <Grip />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="แชท"
        className={ICON_BUTTON_CLASS}
      >
        <MessageCircle />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        aria-label="การแจ้งเตือน"
        className={ICON_BUTTON_CLASS}
      >
        <Bell />
      </Button>

      <AccountMenu />
    </div>
  );
}
