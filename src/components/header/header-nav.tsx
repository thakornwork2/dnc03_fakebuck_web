"use client";

import { House, type LucideIcon, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Add an item here once its page exists.
const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "หน้าหลัก", icon: House },
  { href: "/friends", label: "เพื่อน", icon: Users },
];

/** Main navigation in the middle of the header. Hidden on small screens. */
export function HeaderNav() {
  // usePathname suspends on routes with an unknown dynamic param (e.g.
  // /profile/[userId]) under cacheComponents, which fails the build without a
  // boundary. The fallback is the same menu with no active item.
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <ActiveNavLinks />
    </Suspense>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

/** The menu; `pathname` null means no item is marked active. */
function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="เมนูหลัก" className="hidden h-full md:block">
      <ul className="flex h-full">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            pathname !== null &&
            (href === "/" ? pathname === "/" : pathname.startsWith(href));
          return (
            <li key={href} className="h-full">
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-full w-20 items-center justify-center lg:w-28",
                  // Blue bar under the active item.
                  active &&
                    "text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t-sm after:bg-primary",
                  !active && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-12 w-full items-center justify-center rounded-lg",
                    !active && "group-hover:bg-accent",
                  )}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
