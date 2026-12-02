import Link from "next/link";
import { Logo } from "@/components/logo";
import { HeaderActions } from "./header-actions";
import { HeaderNav } from "./header-nav";
import { HeaderSearch } from "./header-search";

/**
 * Top bar of the signed-in pages, laid out like Facebook's: logo and search
 * on the left, main navigation in the middle, account actions on the right.
 */
export function Header() {
  return (
    // Three columns once the middle nav shows (md); before that, the nav is
    // hidden and the two sides sit at either end.
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between gap-2 bg-card px-4 shadow-sm md:grid md:grid-cols-[1fr_auto_1fr]">
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/" aria-label="หน้าหลัก" className="shrink-0">
          <Logo className="text-2xl sm:text-3xl" />
        </Link>
        <HeaderSearch />
      </div>

      <HeaderNav />

      <HeaderActions />
    </header>
  );
}
