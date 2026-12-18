import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, ClipboardList, PackageSearch } from "lucide-react";
import { getCategories, getParts } from "@/lib/inventory";
import { SITE, SITE_URL } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import { jsonLd } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import Reveal from "@/components/Reveal";
import PartCard from "@/components/PartCard";
import PressCanvas from "@/components/three/PressCanvas";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Printing Press Spare Parts in Nairobi, Kenya` },
  description:
    "Spare parts for Heidelberg Speedmaster SM 74, CD 74, SM 52, GTO and more. Search by part name or number, build an order list and send it to us for a priced invoice.",
  alternates: { canonical: "/" },
};

// Built ahead of time. If the inventory happens to be asleep at that moment the page must not fail
// the deploy, so it shows what it has and rebuilds itself every 5 minutes until the inventory answers.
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

const QUICK = ["gripper", "bearing", "gear", "roller", "spring", "valve"];

export default async function HomePage() {
  const [categories, latest] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 12 }).catch(() => null),
  ]);
  const parts = latest?.items ?? [];

  // A shelf per category, like a shop's aisles: the first three categories, four parts each.
  const aisles = await Promise.all(
    categories.slice(0, 3).map(async (c) => ({
      category: c,
      parts: (await getParts({ category: c.slug, limit: 4 }, { tries: 2 }).catch(() => null))?.items ?? [],
    })),
  );

  const featured = MACHINES.filter((m) => ["sm-74", "cd-74", "sm-52", "xl-75", "gto-52", "sm-102"].includes(m.slug));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />

      <div className="bg-night text-white">
        {/* ── Storefront top: search, 3D, shortcuts ──────────────────────────── */}
        <section className="relative overflow-hidden pb-6 pt-28">
          <div className="blueprint pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_50%_0%,#000_10%,transparent_70%)]" />
          <div className="drift pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
          <div className="drift pointer-events-none absolute right-0 top-32 h-80 w-80 rounded-full bg-amber/15 blur-3xl [animation-delay:-6s]" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-brand" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
                </span>
                Nairobi, Kenya
              </p>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
                Printing press parts, <span className="serif ember-text text-[1.1em] font-normal">ready to order.</span>
              </h1>
              <p className="prose-lines mt-4 text-white/70">
                Search by name or part number, add to your order list, and send it. We confirm availability and send a priced invoice.
              </p>
              <div className="mt-6 max-w-xl rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl">
                <InstantSearch tone="dark" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="py-1 text-xs font-semibold uppercase tracking-wider text-white/45">Popular</span>
                  {QUICK.map((q) => (
                    <Link key={q} href={`/parts?q=${q}`} className="rounded-full border border-white/15 px-3 py-1 text-sm font-semibold capitalize text-white/80 transition hover:border-brand hover:bg-brand hover:text-white">
                      {q}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* The 3D press sits in a frosted glass card with live numbers floating on it. */}
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.05] backdrop-blur-md">
              <PressCanvas mode="hero" className="relative h-[320px] sm:h-[420px]" label="A 3D model of a printing press unit, slowly turning" />
            </div>
          </div>
        </section>

        {/* ── Category pills: like a shop's department bar ────────────────────── */}
        {categories.length > 0 && (
          <nav aria-label="Shop by category" className="sticky top-[76px] z-30 border-y border-white/10 bg-night/80 backdrop-blur-xl">
            <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
              <li className="shrink-0">
                <Link href="/categories" className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-bold">All categories</Link>
              </li>
              {categories.map((c) => (
                <li key={c.id} className="shrink-0">
                  <Link href={`/categories/${c.slug}`} className="inline-block whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 transition hover:border-brand hover:bg-brand/20 hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* ── Parts first ───────────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 pt-12" aria-labelledby="parts-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">In the catalogue</p>
              <h2 id="parts-heading" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Parts you can <span className="serif text-[1.1em] font-normal text-amber">order now</span>
              </h2>
            </div>
            <Link href="/parts" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
              See all parts <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          {parts.length > 0 ? (
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {parts.map((p, i) => (
                <PartCard key={p.slug} part={p} index={i} />
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-white/20 p-8 text-white/70">
              Our parts list is loading. Refresh in a moment, or contact us and we will help you directly.
            </p>
          )}
        </section>

        {/* ── Aisles: a shelf for each category ───────────────────────────────── */}
        {aisles
          .filter((a) => a.parts.length > 0)
          .map(({ category, parts: shelf }) => (
            <section key={category.id} className="mx-auto max-w-6xl px-4 pt-14" aria-label={category.name}>
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{category.name}</h2>
                <Link href={`/categories/${category.slug}`} className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
                  View all <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {shelf.map((p, i) => (
                  <PartCard key={p.slug} part={p} index={i} />
                ))}
              </ul>
            </section>
          ))}

        {/* ── Parts up close: a second 3D scene ──────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 pt-16" aria-labelledby="closeup-heading">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.04] backdrop-blur-md">
            <div className="blueprint pointer-events-none absolute inset-0 opacity-30" />
            <div className="relative px-6 pt-8 text-center sm:px-10">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Up close</p>
              <h2 id="closeup-heading" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                The small parts that <span className="serif text-[1.1em] font-normal text-amber">stop a press.</span>
              </h2>
            </div>
            <PressCanvas mode="parts" className="relative h-[240px] sm:h-[300px]" label="A bearing, a spring, a gear and a bolt turning in 3D" />
            <ul className="relative grid grid-cols-2 gap-2 px-4 pb-6 sm:grid-cols-4 sm:px-8">
              {[
                ["Bearings", "bearing"],
                ["Springs", "spring"],
                ["Gears", "gear"],
                ["Bolts & screws", "screw"],
              ].map(([label, q]) => (
                <li key={q}>
                  <Link href={`/parts?q=${q}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold transition hover:border-brand hover:bg-brand/20">
                    {label} <ArrowRight size={15} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Machines ───────────────────────────────────────────────────────── */}
        <section className="pt-14" aria-labelledby="machines-heading">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3 px-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Find parts by machine</p>
              <h2 id="machines-heading" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Which press do <span className="serif text-[1.1em] font-normal text-amber">you</span> run?
              </h2>
            </div>
            <Link href="/machines" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
              All machines <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ul className="mx-auto mt-6 flex max-w-6xl snap-x gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]">
            {featured.map((m) => (
              <li key={m.slug} className="w-[72%] shrink-0 snap-start sm:w-[40%] lg:w-[28%]">
                <Link
                  href={`/machines/${m.slug}`}
                  className="group relative flex h-48 flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-brand/70"
                >
                  <span className="pointer-events-none absolute -right-3 -top-6 text-[7rem] font-black leading-none text-white/[0.06] transition group-hover:text-brand/25">
                    {m.name.split(" ").pop()}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{m.brand}</span>
                  <span className="mt-1 text-3xl font-extrabold tracking-tight">{m.name}</span>
                  <span className="mt-1 text-sm text-white/60">{m.format || m.kind}</span>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold">
                    See parts <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ── About and how to order, short ────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="about-heading">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <Reveal className="h-full">
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-md sm:p-9">
                <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand/25 blur-3xl" />
                <p className="relative text-sm font-bold uppercase tracking-[0.18em] text-brand">About us</p>
                <h2 id="about-heading" className="relative mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  We find the part, <span className="serif text-[1.1em] font-normal text-amber">so the press can run.</span>
                </h2>
                <p className="prose-lines relative mt-3 text-white/70">
                  {SITE.legalName} supplies spare parts for printing presses from Nairobi. We name the part correctly, check it fits your machine and send a clear, priced invoice.
                </p>
                <Link href="/about" className="relative mt-5 inline-flex items-center gap-2 font-bold text-brand hover:underline">
                  More about us <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={90} className="h-full">
              <ol className="grid h-full gap-3">
                {[
                  { icon: PackageSearch, title: "Find your parts", text: "Search or browse a category or your machine." },
                  { icon: ClipboardList, title: "Send your order list", text: "Add parts, enter your name and phone number." },
                  { icon: ClipboardCheck, title: "Get your receipt", text: "A reference now, a priced invoice from us." },
                ].map(({ icon: Icon, title, text }, i) => (
                  <li key={title} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand"><Icon size={22} aria-hidden /></span>
                    <span>
                      <span className="block text-xs font-bold uppercase tracking-wider text-white/45">Step {i + 1}</span>
                      <span className="block font-bold">{title}</span>
                      <span className="block text-sm text-white/60">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* ── Closing ────────────────────────────────────────────────────────── */}
        <section className="relative mt-16 overflow-hidden px-4 pt-6">
          <PressCanvas mode="gears" className="pointer-events-none absolute -right-10 top-0 hidden h-[420px] w-[420px] opacity-70 lg:block" label="Turning 3D gears" />
          <div className="relative z-10 mx-auto max-w-3xl pb-40 text-center">
            <h2 className="text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Cannot find <span className="serif ember-text text-[1.12em] font-normal">the part?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Tell us the machine and the part number, or send a photo. We will check and come back to you.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="shine inline-flex rounded-xl bg-brand px-7 py-4 font-bold transition hover:bg-brand-dark">Talk to us</Link>
              <Link href="/order" className="inline-flex rounded-xl border border-white/20 px-7 py-4 font-bold transition hover:bg-white/10">Open order list</Link>
            </div>
          </div>
          <div className="heat absolute inset-x-0 bottom-0 h-44" aria-hidden />
        </section>
      </div>
    </>
  );
}
