import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, phoneHref } from "@/lib/site";
import { MACHINES } from "@/lib/machines";

const POPULAR = ["sm-74", "cd-74", "sm-52", "xl-75", "gto-52", "sm-102"];

export default function Footer() {
  const popular = POPULAR.map((s) => MACHINES.find((m) => m.slug === s)).filter((m): m is (typeof MACHINES)[number] => Boolean(m));
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-night text-white print:hidden">
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-2xl font-extrabold tracking-tight">{SITE.legalName}</p>
          <p className="mt-3 max-w-xs text-sm text-white/65">{SITE.description}</p>
          <Link href="/order" className="shine mt-5 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-bold transition hover:bg-brand-dark">
            Start an order
          </Link>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Browse</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/categories" className="hover:text-brand">Categories</Link></li>
            <li><Link href="/parts" className="hover:text-brand">Search every part</Link></li>
            <li><Link href="/machines" className="hover:text-brand">Machines</Link></li>
            <li><Link href="/about" className="hover:text-brand">About us</Link></li>
            <li><Link href="/contact" className="hover:text-brand">Contact</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Parts by machine</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {popular.map((m) => (
              <li key={m.slug}><Link href={`/machines/${m.slug}`} className="hover:text-brand">{m.full}</Link></li>
            ))}
            <li><Link href="/machines" className="font-semibold text-brand hover:underline">All machines →</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Reach us</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden />
              <span>{SITE.address.street}, {SITE.address.city}, {SITE.address.country}</span>
            </li>
            {SITE.phone && (
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-brand" aria-hidden /> <a href={phoneHref(SITE.phone)} className="hover:text-brand">{SITE.phone}</a>
              </li>
            )}
            {SITE.whatsapp && (
              <li className="flex items-center gap-2.5">
                <MessageCircle size={16} className="text-brand" aria-hidden />
                <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand">WhatsApp us</a>
              </li>
            )}
            {SITE.email && (
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-brand" aria-hidden /> <a href={`mailto:${SITE.email}`} className="break-all hover:text-brand">{SITE.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10 px-4 py-6 text-center text-xs text-white/45">
        <p>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
        <p className="mx-auto mt-1.5 max-w-2xl">
          Heidelberg, Speedmaster and other machine names are trademarks of their respective owners. They are used only to
          show which presses our parts are for.
        </p>
      </div>
    </footer>
  );
}
