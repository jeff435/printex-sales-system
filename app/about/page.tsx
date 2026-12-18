import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, ClipboardList, FileText, PackageCheck, PackageSearch, Search, Wrench } from "lucide-react";
import { SITE } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import EnquiryButtons from "@/components/EnquiryButtons";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import ScrollTimeline from "@/components/ScrollTimeline";
import ExplodeStory from "@/components/three/ExplodeStory";

export const metadata: Metadata = {
  title: "About us — what we do",
  description: `${SITE.legalName} supplies printing press spare parts from Nairobi, Kenya, helps you identify the right part, and sends a priced invoice for your order.`,
  alternates: { canonical: "/about" },
};

export const revalidate = 600;

const WORDS = ["Spare parts", "Part identification", "Quotes & invoices", "Cutters & folders", "Nairobi, Kenya"];

export default function AboutPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-night pb-28 pt-36 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_30%_20%,#000_15%,transparent_75%)]" />
        <div className="drift pointer-events-none absolute -right-20 top-10 h-[26rem] w-[26rem] rounded-full bg-brand/30 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">About us</p>
          <h1 className="mt-3 max-w-5xl text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-8xl">
            We find the part, <span className="serif ember-text text-[1.1em] font-normal">so the press can run.</span>
          </h1>
          <p className="prose-lines mt-6 text-lg text-white/70">
            {SITE.legalName} supplies spare parts for printing presses from {SITE.address.city}, {SITE.address.country}. When a
            press stops, the right part is the whole problem. Finding it, naming it correctly and getting a clear price is what we do.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/parts" className="shine inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-bold transition hover:bg-brand-dark">
              Browse parts <ArrowRight size={18} aria-hidden />
            </Link>
            <Link href="/contact" className="inline-flex rounded-xl border border-white/20 px-6 py-3.5 font-bold transition hover:bg-white/10">
              Talk to us
            </Link>
          </div>
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-24" aria-hidden />
      </section>

      {/* ── A quiet strip of what we do ──────────────────────────────────────── */}
      <div className="border-y border-white/10 bg-night py-3" aria-label="What we do">
        <ul className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-8 gap-y-1 px-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
          {WORDS.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>

      {/* ── How a press works (scroll story, 3D) ─────────────────────────────── */}
      <ExplodeStory />

      {/* ── What we do ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-night px-4 py-24 text-white" aria-labelledby="do-heading">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_50%_30%,#000_10%,transparent_70%)]" />
        <div className="drift pointer-events-none absolute -left-24 top-20 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">What we actually do</p>
            <h2 id="do-heading" className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Six things, <span className="serif ember-text text-[1.1em] font-normal">done properly.</span>
            </h2>
          </Reveal>
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { icon: PackageSearch, title: "Supply spare parts", text: "Grippers, bearings, gears, rollers, springs, valves and more, each listed with a photo, a part number and a description." },
              { icon: Search, title: "Identify the right part", text: "Send the part number, or a photo of the old part, and the machine it came from. We confirm what you need before you order." },
              { icon: Camera, title: "Show it before you buy", text: "Every part in the catalogue carries a photo and a plain-language description of what it does on the press." },
              { icon: FileText, title: "Quote and invoice", text: "You send an order list; we confirm availability and send a priced proforma invoice you can act on." },
              { icon: Wrench, title: "Service work", text: "We also quote service work such as repairs and servicing. Ask us what your machine needs." },
              { icon: PackageCheck, title: "Cover many machines", text: `From GTO and Printmaster to Speedmaster 52, 74 and 102 presses, plus cutters and folders — ${MACHINES.length} machines listed so far.` },
            ].map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <TiltCard>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/30">
                      <Icon size={24} aria-hidden />
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold">{title}</h3>
                    <p className="mt-2 text-white/65">{text}</p>
                  </TiltCard>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Timeline ─────────────────────────────────────────────────────────── */}
      <section className="border-t border-white/10 bg-night px-4 py-24 text-white" aria-labelledby="path-heading">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">The path</p>
            <h2 id="path-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">
              From your request <span className="serif ember-text text-[1.1em] font-normal">to your parts.</span>
            </h2>
          </Reveal>
          <div className="mt-14">
            <ScrollTimeline
              steps={[
                { icon: <PackageSearch size={22} />, title: "You find the part", text: "Search by name or part number, or browse your machine or a category. Photos and descriptions help you be sure." },
                { icon: <ClipboardList size={22} />, title: "You send an order list", text: "Add the parts, set the quantities, enter your name and phone number. You get a receipt with a reference straight away." },
                { icon: <ClipboardCheck size={22} />, title: "We confirm", text: "We check availability and the fit for your machine, and call or message you if anything needs a decision." },
                { icon: <FileText size={22} />, title: "We send your invoice", text: "A priced proforma invoice follows, quoting your order reference, so what you ordered and what you pay line up." },
              ]}
            />
          </div>
        </div>
      </section>

      {/* ── Closing ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream px-4 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
              Ready when <span className="serif text-[1.1em] font-normal text-brand">you are.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              Browse the catalogue, or tell us what is wrong with your press and we will help you find the part.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/categories" className="shine inline-flex items-center gap-2 rounded-xl bg-brand px-7 py-4 font-bold text-white transition hover:bg-brand-dark">
                Browse categories <ArrowRight size={18} aria-hidden />
              </Link>
              <EnquiryButtons size="small" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
