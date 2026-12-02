"use client";

import { House, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Add an item here once its page exists.
const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "หน้าหลัก", icon: House },
];

/** Main navigation in the middle of the header. Hidden on small screens. */
export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="เมนูหลัก" className="hidden h-full md:block">
      <ul className="flex h-full">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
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
