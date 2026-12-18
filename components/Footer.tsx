import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, phoneHref } from "@/lib/site";
import { MACHINES } from "@/lib/machines";

export default function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold">{SITE.legalName}</p>
          <p className="mt-2 max-w-xs text-sm text-white/70">{SITE.description}</p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/60">Browse</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/parts" className="hover:text-brand">All parts</Link></li>
            <li><Link href="/about" className="hover:text-brand">About us</Link></li>
            <li><Link href="/contact" className="hover:text-brand">Contact &amp; quotes</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/60">Parts by machine</p>
          <ul className="mt-3 space-y-2 text-sm">
            {MACHINES.map((m) => (
              <li key={m.slug}><Link href={`/machines/${m.slug}`} className="hover:text-brand">{m.full} parts</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-white/60">Reach us</p>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />
              <span>{SITE.address.street}, {SITE.address.city}, {SITE.address.country}</span>
            </li>
            {SITE.phone && (
              <li className="flex items-center gap-2">
                <Phone size={16} aria-hidden /> <a href={phoneHref(SITE.phone)} className="hover:text-brand">{SITE.phone}</a>
              </li>
            )}
            {SITE.whatsapp && (
              <li className="flex items-center gap-2">
                <MessageCircle size={16} aria-hidden />
                <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand">WhatsApp us</a>
              </li>
            )}
            {SITE.email && (
              <li className="flex items-center gap-2">
                <Mail size={16} aria-hidden /> <a href={`mailto:${SITE.email}`} className="hover:text-brand">{SITE.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/50">
        <p>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
        <p className="mx-auto mt-1.5 max-w-2xl">
          Heidelberg and Speedmaster are trademarks of their respective owners. Machine names are used only to show which
          presses our parts are for.
        </p>
      </div>
    </footer>
  );
}
