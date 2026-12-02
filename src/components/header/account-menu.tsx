"use client";

import {
  ChevronRight,
  CircleHelp,
  LogOut,
  type LucideIcon,
  MessageSquareWarning,
  Moon,
  Settings,
  UserRound,
} from "lucide-react";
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

interface MenuEntry {
  label: string;
  icon: LucideIcon;
}

// Shown like Facebook's account menu; not wired up yet.
const MENU_ENTRIES: readonly MenuEntry[] = [
  { label: "การตั้งค่าและความเป็นส่วนตัว", icon: Settings },
  { label: "ความช่วยเหลือและการสนับสนุน", icon: CircleHelp },
  { label: "การแสดงผลและการช่วยการเข้าถึง", icon: Moon },
];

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
        {/* Profile card at the top. */}
        <div className="mb-2 rounded-lg p-1 shadow-[0_2px_12px_rgb(0_0_0/0.12)]">
          <DropdownMenuItem className={ITEM_CLASS}>
            <Avatar className="size-9">
              <AvatarFallback>
                <UserRound />
              </AvatarFallback>
            </Avatar>
            <span className="text-[17px] font-semibold">โปรไฟล์ของคุณ</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="mx-2" />
          <DropdownMenuItem className="justify-center rounded-lg p-2 font-semibold text-primary focus:text-primary">
            ดูโปรไฟล์ทั้งหมด
          </DropdownMenuItem>
        </div>

        <DropdownMenuGroup>
          {MENU_ENTRIES.map(({ label, icon }) => (
            <DropdownMenuItem key={label} className={ITEM_CLASS}>
              <MenuIcon icon={icon} />
              <span className="flex-1">{label}</span>
              <ChevronRight className="text-muted-foreground" />
            </DropdownMenuItem>
          ))}

          <DropdownMenuItem className={ITEM_CLASS}>
            <MenuIcon icon={MessageSquareWarning} />
            <span className="flex-1">ส่งความคิดเห็น</span>
          </DropdownMenuItem>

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

        <p className="px-2 pt-2 pb-1 text-xs leading-5 text-muted-foreground">
          ความเป็นส่วนตัว · ข้อกำหนด · โฆษณา · ตัวเลือกโฆษณา · คุกกี้ ·
          เพิ่มเติม · fookbace © 2026
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
