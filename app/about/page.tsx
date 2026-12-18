import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, ClipboardList, FileText, PackageCheck, PackageSearch, Search, Wrench, Cog } from "lucide-react";
import { getCategories, getParts } from "@/lib/inventory";
import { SITE } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import EnquiryButtons from "@/components/EnquiryButtons";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import ScrollTimeline from "@/components/ScrollTimeline";
import ExplodeStory from "@/components/three/ExplodeStory";

export const metadata: Metadata = {
  title: "About us — what we do",
  description: `${SITE.legalName} supplies printing press spare parts from Nairobi, Kenya, helps you identify the right part, and sends a priced invoice for your order.`,
  alternates: { canonical: "/about" },
};

export const revalidate = 600;

const WORDS = ["Spare parts", "Part identification", "Quotes & invoices", "Heidelberg presses", "Cutters & folders", "Nairobi, Kenya"];

export default async function AboutPage() {
  const [categories, parts] = await Promise.all([getCategories().catch(() => []), getParts({ limit: 1 }).catch(() => null)]);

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

          <dl className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { n: parts?.total ?? 0, label: "parts in the catalogue" },
              { n: categories.length, label: "categories" },
              { n: MACHINES.length, label: "machines covered", suffix: "+" },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 90}>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                  <dt className="text-sm font-semibold text-white/60">{s.label}</dt>
                  <dd className="mt-1 text-6xl font-extrabold tracking-tight">
                    <CountUp to={s.n} suffix={s.suffix} />
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-24" aria-hidden />
      </section>

      {/* ── Ticker ───────────────────────────────────────────────────────────── */}
      <div className="marquee marquee-fast marquee-reverse overflow-hidden bg-brand py-3 text-white" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {WORDS.map((w) => (
                <li key={`${copy}-${w}`} className="flex items-center whitespace-nowrap text-sm font-extrabold uppercase tracking-[0.18em]">
                  <span className="px-6">{w}</span>
                  <Cog size={16} className="text-white/70" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ── How a press works (scroll story, 3D) ─────────────────────────────── */}
      <ExplodeStory />

      {/* ── What we do ───────────────────────────────────────────────────────── */}
      <section className="bg-cream px-4 py-24" aria-labelledby="do-heading">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">What we actually do</p>
            <h2 id="do-heading" className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Six things, <span className="serif text-[1.1em] font-normal text-brand">done properly.</span>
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
                  <div className="group relative h-full overflow-hidden rounded-3xl border border-line bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:border-brand/60 hover:shadow-xl hover:shadow-brand/10">
                    <span className="absolute -right-3 -top-4 text-8xl font-black text-ink/[0.04]" aria-hidden>{i + 1}</span>
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-night text-white transition group-hover:bg-brand">
                      <Icon size={24} aria-hidden />
                    </span>
                    <h3 className="relative mt-5 text-xl font-extrabold">{title}</h3>
                    <p className="relative mt-2 text-muted">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Timeline ─────────────────────────────────────────────────────────── */}
      <section className="bg-night px-4 py-24 text-white" aria-labelledby="path-heading">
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
