import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, ClipboardList, PackageSearch } from "lucide-react";
import { getCategories, getParts, getPromos } from "@/lib/inventory";
import { SITE, SITE_URL } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import { jsonLd } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import Reveal from "@/components/Reveal";
import PartCard from "@/components/PartCard";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Printing Press Spare Parts in Nairobi, Kenya` },
  description:
    "Spare parts for Heidelberg Speedmaster SM 74, CD 74, SM 52, GTO and more. Search by part name or number, fill a basket and send it to us for a priced invoice.",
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
  const [categories, latest, promos] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 12 }).catch(() => null),
    getPromos(),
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
          <div className="aurora pointer-events-none absolute inset-0" />

          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <div>
              <h1 className="rise text-[2rem] font-extrabold leading-[1.12] tracking-tight min-[400px]:text-4xl sm:text-6xl">
                Printing press parts, <span className="serif ember-text text-[1.1em] font-normal">ready to order.</span>
              </h1>
              <p className="rise prose-lines mx-auto mt-4 text-base text-white/70 sm:text-lg" style={{ animationDelay: "120ms" }}>
                Search by name or part number, add what you need to your basket, and send it. We confirm availability and send a priced invoice.
              </p>
              <div className="rise mx-auto mt-7 max-w-xl rounded-3xl bg-white/[0.07] p-4 text-left shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-5" style={{ animationDelay: "240ms" }}>
                <InstantSearch tone="dark" />
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK.map((q) => (
                    <Link key={q} href={`/parts?q=${q}`} className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-sm font-semibold capitalize text-white/80 transition hover:bg-brand hover:text-white">
                      {q}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Category pills: like a shop's department bar ────────────────────── */}
        {categories.length > 0 && (
          <nav aria-label="Shop by category" className="sticky top-[76px] z-30 bg-night/80 backdrop-blur-xl">
            <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
              <li className="shrink-0">
                <Link href="/categories" className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-bold">All categories</Link>
              </li>
              {categories.map((c) => (
                <li key={c.id} className="shrink-0">
                  <Link href={`/categories/${c.slug}`} className="inline-block whitespace-nowrap rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-white/85 transition hover:border-brand hover:bg-brand/20 hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* ── On offer: promotions the team sets up in the inventory ──────────── */}
        {promos.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="offers-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="offers-heading" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                On <span className="serif ember-text text-[1.1em] font-normal">offer</span>
              </h2>
              <Link href="/parts" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
                Browse everything <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <div className="mt-6 space-y-8">
              {promos.map((promo) => (
                <div key={promo.id} className="rounded-[2rem] bg-gradient-to-br from-brand/25 via-white/[0.06] to-white/[0.03] p-4 shadow-2xl shadow-black/30 sm:p-6">
                  <div className="flex flex-wrap items-center gap-3 px-1 pb-4">
                    {promo.badge && <span className="rounded-full bg-brand px-3.5 py-1.5 text-sm font-extrabold">{promo.badge}</span>}
                    <div className="min-w-0">
                      <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">{promo.title}</h3>
                      {promo.blurb && <p className="text-white/65">{promo.blurb}</p>}
                    </div>
                    {promo.ends_at && (
                      <p className="ml-auto text-sm font-semibold text-amber">
                        Ends {new Date(promo.ends_at).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
                      </p>
                    )}
                  </div>
                  <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {promo.parts.slice(0, 8).map((p, i) => (
                      <PartCard key={p.slug} part={p} index={i} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Shop by category: tiles ─────────────────────────────────────────── */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="cats-heading">
            <h2 id="cats-heading" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Shop by <span className="serif text-[1.1em] font-normal text-amber">category</span>
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {categories.slice(0, 8).map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="group flex h-full min-h-28 flex-col justify-between rounded-3xl bg-white/[0.06] p-4 transition duration-300 hover:-translate-y-1 hover:bg-white/10 hover:shadow-2xl hover:shadow-brand/20 sm:p-5"
                  >
                    <span className="break-words text-base font-bold leading-snug sm:text-lg">{c.name}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                      Shop <ArrowRight size={15} className="transition group-hover:translate-x-1" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Parts first ───────────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 pt-12" aria-labelledby="parts-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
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



        {/* ── Machines ───────────────────────────────────────────────────────── */}
        <section className="pt-14" aria-labelledby="machines-heading">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-3 px-4">
            <div>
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
                  className="group relative flex h-48 flex-col overflow-hidden rounded-3xl bg-white/[0.06] p-5 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-brand/70"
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
              <div className="relative h-full overflow-hidden rounded-3xl bg-white/[0.06] p-7 backdrop-blur-md sm:p-9">
                <div className="aurora pointer-events-none absolute inset-0" />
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
                  { icon: ClipboardList, title: "Send your basket", text: "Add parts, enter your name and phone number." },
                  { icon: ClipboardCheck, title: "Get your receipt", text: "A reference now, a priced invoice from us." },
                ].map(({ icon: Icon, title, text }, i) => (
                  <li key={title} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] p-4 backdrop-blur-md">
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
          <div className="relative z-10 mx-auto max-w-3xl pb-40 text-center">
            <h2 className="text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Cannot find <span className="serif ember-text text-[1.12em] font-normal">the part?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">Tell us the machine and the part number, or send a photo. We will check and come back to you.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="shine inline-flex rounded-xl bg-brand px-9 py-5 text-lg font-bold transition hover:bg-brand-dark">Talk to us</Link>
              <Link href="/order" className="inline-flex rounded-xl px-9 py-5 text-lg font-bold transition hover:bg-white/10">Open basket</Link>
            </div>
          </div>
          <div className="heat absolute inset-x-0 bottom-0 h-44" aria-hidden />
        </section>
      </div>
    </>
  );
}
