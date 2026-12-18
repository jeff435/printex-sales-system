import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, hasContactChannel, phoneHref } from "@/lib/site";
import EnquiryButtons from "@/components/EnquiryButtons";
import Reveal from "@/components/Reveal";
import PressCanvas from "@/components/three/PressCanvas";

export const metadata: Metadata = {
  title: "Contact us & request a quote",
  description: `Contact ${SITE.legalName} in ${SITE.address.city}, ${SITE.address.country} for printing press spare parts and quotes.`,
  alternates: { canonical: "/contact" },
};

const card =
  "flex items-center gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 transition hover:bg-white/15 hover:ring-brand/60";

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="drift pointer-events-none absolute -right-16 top-10 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">Contact</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Tell us what you <span className="text-brand">need.</span>
          </h1>
          <p className="prose-lines mt-4 text-lg text-white/75">
            Send the part name or number, and the machine it is for. We will reply with the price and availability.
          </p>

          <Reveal className="mt-7">
            <EnquiryButtons />
          </Reveal>

          <ul className="mt-9 space-y-3">
            <li className={card}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand"><MapPin size={20} aria-hidden /></span>
              <span>
                <span className="block font-semibold">{SITE.legalName}</span>
                <span className="block text-white/70">{SITE.address.street}, {SITE.address.city}, {SITE.address.country}</span>
              </span>
            </li>
            {SITE.phone && (
              <li>
                <a href={phoneHref(SITE.phone)} className={card}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand"><Phone size={20} aria-hidden /></span>
                  <span>
                    <span className="block text-sm text-white/60">Call us</span>
                    <span className="block font-semibold">{SITE.phone}</span>
                  </span>
                </a>
              </li>
            )}
            {SITE.whatsapp && (
              <li>
                <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className={card}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand"><MessageCircle size={20} aria-hidden /></span>
                  <span>
                    <span className="block text-sm text-white/60">WhatsApp</span>
                    <span className="block font-semibold">Chat with us</span>
                  </span>
                </a>
              </li>
            )}
            {SITE.email && (
              <li>
                <a href={`mailto:${SITE.email}`} className={card}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand"><Mail size={20} aria-hidden /></span>
                  <span>
                    <span className="block text-sm text-white/60">Email</span>
                    <span className="block font-semibold">{SITE.email}</span>
                  </span>
                </a>
              </li>
            )}
          </ul>

          {!hasContactChannel && (
            <p className="mt-6 rounded-2xl border border-dashed border-white/25 p-5 text-white/70">
              Our phone and email details are being added to this page. Please visit us at the address above.
            </p>
          )}
        </div>

        <PressCanvas
          mode="gears"
          className="relative h-[320px] sm:h-[420px] lg:h-[520px]"
          label="Three meshing 3D gears, turning slowly"
        />
      </div>
    </section>
  );
}
