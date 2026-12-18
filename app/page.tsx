import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, MessageCircle, PackageSearch } from "lucide-react";
import { getCategories, getParts } from "@/lib/inventory";
import { SITE, SITE_URL } from "@/lib/site";
import { MACHINES, PART_FAMILIES } from "@/lib/machines";
import { jsonLd } from "@/lib/format";
import PartCard from "@/components/PartCard";
import InstantSearch from "@/components/InstantSearch";
import EnquiryButtons from "@/components/EnquiryButtons";
import Reveal from "@/components/Reveal";
import PressCanvas from "@/components/three/PressCanvas";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Printing Press Spare Parts in Nairobi, Kenya` },
  description:
    "Spare parts for Heidelberg Speedmaster SM 74, CD 74 and SM 52 presses and more. Search by part number, see what is in stock, and request a quote on WhatsApp.",
  alternates: { canonical: "/" },
};

// The home page is built ahead of time. If the inventory happens to be asleep or down at that
// moment it must not fail the whole deploy, so it shows what it has and rebuilds itself
// every 5 minutes until the inventory answers.
export const revalidate = 300;

const siteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.name,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/parts?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default async function HomePage() {
  const [categories, latest] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 8 }).catch(() => null),
  ]);
  const parts = latest?.items ?? [];
  const tickerWords = categories.length > 0 ? categories.map((c) => c.name) : PART_FAMILIES.map((f) => f.label);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="drift pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <div className="drift pointer-events-none absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-brand/15 blur-3xl [animation-delay:-6s]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              <span className="h-2 w-2 rounded-full bg-brand" aria-hidden /> Nairobi, Kenya
            </p>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Keep your press <span className="text-brand">running.</span>
            </h1>
            <p className="prose-lines mt-5 text-lg text-white/75">
              Printing press spare parts for the Speedmaster SM 74, CD 74 and SM 52 and more. Search by part number, see
              what is in stock, and get a quote on WhatsApp.
            </p>

            <div className="mt-7 max-w-xl rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
              <InstantSearch tone="dark" />
            </div>

            <ul className="mt-6 flex flex-wrap gap-2.5 text-sm font-semibold">
              {latest && latest.total > 0 && (
                <li className="rounded-full bg-white/10 px-3.5 py-1.5 ring-1 ring-white/15">
                  {latest.total.toLocaleString("en-KE")} parts in the catalogue
                </li>
              )}
              {categories.length > 0 && (
                <li className="rounded-full bg-white/10 px-3.5 py-1.5 ring-1 ring-white/15">{categories.length} categories</li>
              )}
              <li className="rounded-full bg-white/10 px-3.5 py-1.5 ring-1 ring-white/15">Search by part number</li>
            </ul>
          </div>

          <PressCanvas
            mode="hero"
            className="relative h-[340px] sm:h-[440px] lg:h-[540px]"
            label="A 3D model of a printing press unit, slowly turning"
          />
        </div>
      </section>

      {/* ── Ticker ───────────────────────────────────────────────────────────── */}
      <div className="marquee overflow-hidden bg-brand py-3 text-white" aria-label="Part families we supply">
        <div className="marquee-track" aria-hidden>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {tickerWords.map((word) => (
                <li key={`${copy}-${word}`} className="flex items-center whitespace-nowrap text-sm font-bold uppercase tracking-[0.16em]">
                  <span className="px-6">{word}</span>
                  <span className="text-white/60">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ── Machines ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="machines-heading">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Find parts by machine</p>
          <h2 id="machines-heading" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Which press do you run?
          </h2>
        </Reveal>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {MACHINES.map((m, i) => (
            <li key={m.slug}>
              <Reveal delay={i * 90} className="h-full">
                <Link
                  href={`/machines/${m.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-ink p-6 text-white transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand/20"
                >
                  <span className="pointer-events-none absolute -right-6 -top-10 text-[9rem] font-black leading-none text-white/[0.06] transition group-hover:text-brand/25">
                    {m.name.split(" ")[1]}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Speedmaster</span>
                  <span className="mt-1 text-4xl font-extrabold tracking-tight">{m.name}</span>
                  <span className="mt-3 text-sm text-white/70">{m.blurb}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-white">
                    See parts <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Categories ───────────────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="categories-heading">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">The register</p>
            <h2 id="categories-heading" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Shop by category
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <li key={c.id}>
                <Reveal delay={(i % 3) * 70} className="h-full">
                  <Link
                    href={`/categories/${c.slug}`}
                    className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-lg hover:shadow-brand/10"
                  >
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-soft text-2xl font-black text-brand transition group-hover:bg-brand group-hover:text-white">
                      {c.code || c.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1 font-semibold leading-snug">{c.name}</span>
                    <ArrowRight size={18} className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand" aria-hidden />
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Parts ────────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="parts-heading">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">From the shelf</p>
            <h2 id="parts-heading" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Parts we supply
            </h2>
          </div>
          <Link href="/parts" className="inline-flex items-center gap-2 font-semibold text-brand hover:underline">
            See all {latest?.total ? latest.total.toLocaleString("en-KE") : ""} parts <ArrowRight size={16} aria-hidden />
          </Link>
        </Reveal>
        {parts.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {parts.map((p, i) => (
              <PartCard key={p.slug} part={p} index={i} />
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-line p-8 text-muted">
            Our parts list is being updated. Please check back shortly, or contact us and we will help you directly.
          </p>
        )}
      </section>

      {/* ── How to order ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="how-heading">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Simple</p>
          <h2 id="how-heading" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            How to order
          </h2>
        </Reveal>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: PackageSearch, title: "Find your part", text: "Search by name or part number, or browse a category or your machine." },
            { icon: MessageCircle, title: "Ask for a quote", text: "Send us the part with one tap. We reply with the price and availability." },
            { icon: ClipboardList, title: "Confirm your order", text: "Once you agree, we prepare your order and invoice." },
          ].map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 90} className="h-full">
                <div className="relative h-full overflow-hidden rounded-3xl border border-line p-6">
                  <span className="absolute right-4 top-2 text-6xl font-black text-soft" aria-hidden>{i + 1}</span>
                  <Icon className="relative text-brand" size={28} aria-hidden />
                  <h3 className="relative mt-4 text-lg font-bold">{title}</h3>
                  <p className="relative mt-1 text-muted">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Closing call to action ───────────────────────────────────────────── */}
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:p-12">
            <div className="drift pointer-events-none absolute -right-10 -top-16 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">Cannot find the part you need?</h2>
            <p className="prose-lines relative mt-3 text-lg text-white/75">
              Tell us the machine and the part number, or send a photo. We will check and come back to you.
            </p>
            <div className="relative mt-6">
              <EnquiryButtons />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
