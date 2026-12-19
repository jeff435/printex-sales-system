import Link from "next/link";
import { SITE } from "@/lib/site";
import CartButton from "@/components/CartButton";
import MobileMenu from "@/components/MobileMenu";
import { UserRound } from "lucide-react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/machines", label: "Machines" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track order" },
];

export default function Header() {
  return (
    // A floating dark pill that stays at the top while you scroll, over every page.
    <header className="sticky top-0 z-40 px-3 pt-3 print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl bg-black/75 px-3 py-2 text-white shadow-lg shadow-black/20 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} — home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-extrabold" aria-hidden>
            P
          </span>
          <span className="hidden text-lg font-bold tracking-tight min-[400px]:inline">{SITE.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-semibold md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg px-3.5 py-2 text-white/80 transition hover:bg-white/10 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/account" aria-label="My orders" className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20">
            <UserRound size={18} aria-hidden />
          </Link>
          <CartButton />
          <MobileMenu links={NAV} />
        </div>
      </div>
    </header>
  );
}
