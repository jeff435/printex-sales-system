import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { SITE, phoneHref } from "@/lib/site";

const NAV = [
  { href: "/parts", label: "All parts" },
  { href: "/machines", label: "Machines" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  return (
    // Sticky from tablet width up (about 61px tall). On a phone the menu can wrap to two rows,
    // so it scrolls away instead of covering a third of the screen.
    <header className="z-40 border-b border-line bg-white/90 backdrop-blur sm:sticky sm:top-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} — home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-extrabold text-white" aria-hidden>
            P
          </span>
          <span className="text-lg font-bold tracking-tight">{SITE.name}</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 text-sm font-semibold">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 transition hover:bg-soft hover:text-brand">
              {item.label}
            </Link>
          ))}
          {SITE.whatsapp ? (
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-white transition hover:bg-brand-dark"
            >
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </a>
          ) : SITE.phone ? (
            <a
              href={phoneHref(SITE.phone)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-white transition hover:bg-brand-dark"
            >
              <Phone size={16} aria-hidden /> Call us
            </a>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
