import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ClipboardList, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { SITE, hasContactChannel, phoneHref } from "@/lib/site";
import Reveal from "@/components/Reveal";
import PressCanvas from "@/components/three/PressCanvas";

export const metadata: Metadata = {
  title: "Contact us — WhatsApp, phone, email",
  description: `Contact ${SITE.legalName} in ${SITE.address.city}, ${SITE.address.country} on WhatsApp, by phone or by email for printing press spare parts.`,
  alternates: { canonical: "/contact" },
};

const hello = "Hello Printex, I need help finding a part for my press.";

interface Card {
  key: string;
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  external: boolean;
  note: string;
}

export default function ContactPage() {
  // Only the channels that are configured show up.
  const cards: Card[] = [];
  if (SITE.whatsapp) {
    cards.push({
      key: "wa",
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Message us now",
      href: `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(hello)}`,
      external: true,
      note: "Fastest. Send a photo of the part.",
    });
  }
  if (SITE.phone) {
    cards.push({ key: "tel", icon: Phone, label: "Call", value: SITE.phone, href: phoneHref(SITE.phone), external: false, note: "Speak to us directly." });
  }
  if (SITE.email) {
    cards.push({
      key: "mail",
      icon: Mail,
      label: "Email",
      value: SITE.email,
      href: `mailto:${SITE.email}?subject=${encodeURIComponent("Spare part enquiry")}&body=${encodeURIComponent(hello)}`,
      external: false,
      note: "Best for long parts lists and attachments.",
    });
  }

  return (
    <>
      <section className="relative overflow-hidden bg-night pb-28 pt-36 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_70%_40%,#000_15%,transparent_75%)]" />
        <div className="drift pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-amber/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Contact</p>
            <h1 className="mt-3 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-8xl">
              Let&apos;s find <span className="serif ember-text text-[1.1em] font-normal">your part.</span>
            </h1>
            <p className="prose-lines mt-6 text-lg text-white/70">
              Tell us the machine and the part number, or send a photo of the old part. We reply with availability and a priced invoice.
            </p>

            {hasContactChannel ? (
              <ul className="mt-9 space-y-3">
                {cards.map(({ key, icon: Icon, label, value, href, external, note }, i) => (
                  <li key={key}>
                    <Reveal delay={i * 80}>
                      <a
                        href={href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-brand/70 hover:bg-white/10"
                      >
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                          <Icon size={26} aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold uppercase tracking-[0.16em] text-white/50">{label}</span>
                          <span className="block break-all text-lg font-extrabold">{value}</span>
                          <span className="block text-sm text-white/55">{note}</span>
                        </span>
                        <ArrowUpRight size={22} className="shrink-0 text-white/40 transition group-hover:rotate-12 group-hover:text-brand" aria-hidden />
                      </a>
                    </Reveal>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-9 max-w-xl rounded-2xl border border-white/15 bg-white/5 p-5 text-white/75">
                Our phone, WhatsApp and email details are being added to this page. In the meantime, send us your parts list with
                the order form below — it reaches us directly.
              </p>
            )}

            <Reveal delay={240}>
              <Link href="/order" className="shine mt-3 flex items-center gap-4 rounded-2xl bg-brand p-4 transition hover:bg-brand-dark">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <ClipboardList size={26} aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-white/75">Order form</span>
                  <span className="block text-lg font-extrabold">Send us your parts list</span>
                  <span className="block text-sm text-white/80">Get a receipt with a reference straight away.</span>
                </span>
                <ArrowUpRight size={22} aria-hidden />
              </Link>
            </Reveal>
          </div>

          <PressCanvas
            mode="gears"
            className="relative h-[300px] sm:h-[420px] lg:h-[520px]"
            label="Turning 3D gears"
          />
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-24" aria-hidden />
      </section>

      <section className="bg-cream px-4 py-20">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          <Reveal className="h-full">
            <div className="h-full rounded-3xl border border-line bg-white p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-night text-white"><MapPin size={24} aria-hidden /></span>
              <h2 className="mt-5 text-2xl font-extrabold">Find us</h2>
              <address className="mt-2 text-lg not-italic text-muted">
                {SITE.legalName}
                <br />
                {SITE.address.street}
                <br />
                {SITE.address.city}, {SITE.address.country}
              </address>
            </div>
          </Reveal>
          <Reveal delay={90} className="h-full">
            <div className="h-full rounded-3xl bg-night p-8 text-white">
              <h2 className="text-2xl font-extrabold">
                Before you <span className="serif text-[1.15em] font-normal text-amber">message us</span>
              </h2>
              <ul className="mt-4 space-y-2.5 text-white/75">
                <li>• Say which machine it is for, for example SM 74 or GTO 52.</li>
                <li>• Send the part number if it is printed on the part.</li>
                <li>• A clear photo of the old part helps us match it.</li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
