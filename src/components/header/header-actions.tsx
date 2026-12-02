import { Bell, Grip, MessageCircle, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ICON_BUTTON_CLASS =
  "size-10 rounded-full [&_svg:not([class*='size-'])]:size-5";

/** Round buttons on the right of the header. Not wired up yet. */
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

      {/* Will open the account menu (logout) in the next step. */}
      <Button
        variant="ghost"
        size="icon"
        aria-label="บัญชีของคุณ"
        className="size-10 rounded-full p-0"
      >
        <Avatar className="size-10">
          <AvatarFallback>
            <UserRound />
          </AvatarFallback>
        </Avatar>
      </Button>
    </div>
  );
}
