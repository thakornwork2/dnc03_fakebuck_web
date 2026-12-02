"use client";

import { LogOut, type LucideIcon, UserRound } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { logoutAction } from "@/features/auth/actions/logout.action";

// Icons a bit larger than shadcn's default, like Facebook's menu.
const ITEM_CLASS =
  "gap-3 rounded-lg p-2 text-[15px] font-medium [&_svg:not([class*='size-'])]:size-5";

/** Grey circle behind a menu icon, as in Facebook's menu. */
function MenuIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
      <Icon aria-hidden="true" />
    </span>
  );
}

/** Avatar button in the header that opens the account menu. */
export function AccountMenu() {
  // Stays true until the redirect to /login has finished.
  const [isPending, startTransition] = useTransition();

  function logout(event: Event) {
    // Keep the menu open so the spinner shows while signing out.
    event.preventDefault();
    startTransition(async () => {
      try {
        await logoutAction();
      } catch (error) {
        // On success the action calls redirect(), which reaches the client as
        // a rejected promise. Let Next handle it (navigate to /login).
        unstable_rethrow(error);
        console.error("logout: server action failed", error);
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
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
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[360px] max-w-[calc(100vw-2rem)] rounded-xl p-2 shadow-lg"
      >
        {/* Only items that work; more come with their pages. */}
        <DropdownMenuGroup>
          <DropdownMenuItem
            className={ITEM_CLASS}
            disabled={isPending}
            onSelect={logout}
          >
            {isPending ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Spinner />
              </span>
            ) : (
              <MenuIcon icon={LogOut} />
            )}
            <span className="flex-1">
              {isPending ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
            </span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
