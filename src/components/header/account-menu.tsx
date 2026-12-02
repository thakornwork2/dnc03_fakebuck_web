"use client";

import { LogOut, type LucideIcon, UserRound } from "lucide-react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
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

/** Placeholder avatar until the user's data is loaded from the API. */
function UserAvatar({ className }: { className: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback>
        <UserRound />
      </AvatarFallback>
    </Avatar>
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
          <UserAvatar className="size-10" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[360px] max-w-[calc(100vw-2rem)] rounded-xl p-2 shadow-lg"
      >
        {/* Profile card at the top, as on Facebook. Shows the user's name
            once the menu is connected to GET /auth/me. */}
        <div className="mb-2 rounded-lg p-1 shadow-[0_2px_12px_rgb(0_0_0/0.12)]">
          <DropdownMenuItem asChild className={ITEM_CLASS}>
            <Link href="/profile">
              <UserAvatar className="size-9" />
              <span className="min-w-0 truncate text-[17px] font-semibold">
                โปรไฟล์ของคุณ
              </span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="mx-2" />
          <DropdownMenuItem
            asChild
            className="justify-center rounded-lg p-2 font-semibold text-primary focus:text-primary"
          >
            <Link href="/profile">ดูโปรไฟล์ทั้งหมด</Link>
          </DropdownMenuItem>
        </div>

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
