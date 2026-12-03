"use client";

import { type LucideIcon, Send, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

const ITEMS: readonly { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/friends", label: "คำขอเป็นเพื่อน", icon: UserPlus },
  { href: "/friends/sent", label: "คำขอที่ส่งไป", icon: Send },
  { href: "/friends/list", label: "เพื่อนทั้งหมด", icon: Users },
];

/**
 * The /friends menu: a column on the left from md, a row of buttons on top
 * below that. No counts: the layout is not re-rendered when moving between
 * the pages, so they would go stale (each page shows its own count).
 */
export function FriendsNav() {
  // usePathname suspends while prerendering; the fallback marks nothing
  // active (same as HeaderNav).
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNavLinks />
    </Suspense>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="เมนูเพื่อน">
      <ul className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-semibold",
                  active
                    ? "bg-secondary text-primary"
                    : "bg-secondary md:bg-transparent md:hover:bg-accent",
                )}
              >
                <span
                  className={cn(
                    "hidden size-9 items-center justify-center rounded-full md:flex",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
