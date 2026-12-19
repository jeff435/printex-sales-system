import Link from "next/link";
import { SITE } from "@/lib/site";
import MobileMenu from "@/components/MobileMenu";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/promos", label: "Promos" },
  { href: "/machines", label: "Machines" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track order" },
];

export default function Header() {
  return (
    // A white bar that stays at the top while you scroll. On phones the main places are in the tab bar at the bottom.
    <header className="sticky top-0 z-40 bg-white/95 text-ink shadow-[0_6px_24px_-12px_rgba(60,35,5,0.25)] backdrop-blur-xl print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} — home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-extrabold text-white" aria-hidden>
            P
          </span>
          <span className="text-lg font-bold tracking-tight">{SITE.name}</span>
        </Link>

        <MobileMenu links={NAV} />
      </div>
    </header>
  );
}
