import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, ClipboardList, Cog, FileText, PackageSearch, Search } from "lucide-react";
import { getCategories, getParts, mediaUrl } from "@/lib/inventory";
import { SITE, SITE_URL } from "@/lib/site";
import { MACHINES } from "@/lib/machines";
import { jsonLd } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import AddToOrder from "@/components/AddToOrder";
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

const TILTS = ["-rotate-6", "-rotate-3", "rotate-0", "rotate-3", "rotate-6"];

export default async function HomePage() {
  const [categories, latest] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 10 }).catch(() => null),
  ]);
  const parts = latest?.items ?? [];
  const fan = parts.filter((p) => p.thumbnail_url).slice(0, 5);
  const ticker = MACHINES.filter((m) => m.formatClass !== "other").map((m) => `${m.brand} ${m.name}`);
  const featured = MACHINES.filter((m) => ["sm-74", "cd-74", "sm-52", "xl-75", "gto-52", "sm-102"].includes(m.slug));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-night pt-28 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_50%_30%,#000_20%,transparent_75%)]" />
        <div className="drift pointer-events-none absolute -left-24 top-24 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <div className="drift pointer-events-none absolute -right-20 top-40 h-[26rem] w-[26rem] rounded-full bg-amber/15 blur-3xl [animation-delay:-6s]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-4 px-4 pb-44 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white/80">
              <span className="relative flex h-2 w-2">
                <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-brand" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              Nairobi, Kenya
            </p>
            <h1 className="mt-6 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">
              Spare parts for
              <br />
              presses that <span className="serif ember-text text-[1.12em] font-normal">never stop.</span>
            </h1>
            <p className="prose-lines mt-6 text-lg text-white/70">
              Find the part by name or number, add it to your order list, and send it to us. We come back with availability
              and a priced invoice for the Speedmaster SM 74, CD 74, SM 52, GTO and many more.
            </p>

            <div className="mt-8 max-w-xl rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
              <InstantSearch tone="dark" />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/categories" className="shine inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-bold transition hover:bg-brand-dark">
                Browse categories <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href="/machines" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-bold transition hover:bg-white/10">
                Find by machine
              </Link>
            </div>
          </div>

          <PressCanvas
            mode="hero"
            className="relative h-[320px] sm:h-[440px] lg:h-[560px]"
            label="A 3D model of a printing press unit, slowly turning"
          />
        </div>

        <div className="heat absolute inset-x-0 bottom-0 h-40" aria-hidden />
      </section>

      {/* ── Machine ticker ───────────────────────────────────────────────────── */}
      <div className="marquee overflow-hidden bg-night py-5 text-white" aria-label="Machines we supply parts for">
        <div className="marquee-track" aria-hidden>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {ticker.map((word, i) => (
                <li key={`${copy}-${word}`} className="flex items-center whitespace-nowrap">
                  <span className={`px-6 text-4xl font-extrabold uppercase tracking-tight sm:text-5xl ${i % 2 ? "outline-text" : ""}`}>{word}</span>
                  <Cog size={26} className="text-brand" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ── Bento ────────────────────────────────────────────────────────────── */}
      <section className="bg-night px-4 pb-20 pt-6 text-white" aria-labelledby="bento-heading">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 id="bento-heading" className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Everything a press needs, <span className="serif ember-text text-[1.1em] font-normal">in one list.</span>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-6">
            <Reveal className="md:col-span-3" delay={0}>
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 bg-panel p-7">
                <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/30 blur-3xl" />
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">In the catalogue</p>
                <p className="mt-3 text-7xl font-extrabold tracking-tight">
                  <CountUp to={latest?.total ?? 0} />
                </p>
                <p className="mt-2 text-white/65">printing press parts with photos, part numbers and descriptions.</p>
              </div>
            </Reveal>
            <Reveal className="md:col-span-3" delay={80}>
              <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 bg-panel p-7">
                <div className="pointer-events-none absolute -bottom-12 -left-8 h-44 w-44 rounded-full bg-amber/25 blur-3xl" />
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Machines covered</p>
                <p className="mt-3 text-7xl font-extrabold tracking-tight">
                  <CountUp to={MACHINES.length} suffix="+" />
                </p>
                <p className="mt-2 text-white/65">Heidelberg, Polar, Stahl, Komori, Mitsubishi, Ryobi, manroland, Adast and more.</p>
              </div>
            </Reveal>

            {[
              { icon: Search, title: "Find it fast", text: "Type a name or part number and matching parts appear as you type.", href: "/parts", cta: "Search parts" },
              { icon: ClipboardList, title: "Build your list", text: "Tap Add to order on anything you need. Change quantities any time.", href: "/order", cta: "Open order list" },
              { icon: FileText, title: "Get your receipt", text: "Send the list and get an order receipt with a reference to print or save.", href: "/order", cta: "How it works" },
            ].map(({ icon: Icon, title, text, href, cta }, i) => (
              <Reveal key={title} className="md:col-span-2" delay={i * 80}>
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-3xl border border-white/10 bg-panel p-7 transition hover:-translate-y-1 hover:border-brand/60"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-brand transition group-hover:bg-brand group-hover:text-white">
                    <Icon size={24} aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{title}</h3>
                  <p className="mt-1.5 flex-1 text-white/65">{text}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">
                    {cta} <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Parts fan ────────────────────────────────────────────────────────── */}
      {fan.length >= 3 && (
        <section className="overflow-hidden bg-cream px-4 py-20" aria-labelledby="fan-heading">
          <div className="mx-auto max-w-6xl">
            <Reveal className="text-center">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">From the shelf</p>
              <h2 id="fan-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Real parts, <span className="serif text-[1.1em] font-normal text-brand">real photos.</span>
              </h2>
            </Reveal>
            <ul className="mt-14 flex flex-wrap items-center justify-center gap-5 lg:flex-nowrap lg:gap-0">
              {fan.map((p, i) => {
                const image = mediaUrl(p.thumbnail_url);
                return (
                  <li
                    key={p.slug}
                    className={`relative w-[44%] max-w-[230px] transition duration-300 hover:z-10 hover:-translate-y-4 hover:rotate-0 lg:-mx-3 lg:w-1/5 lg:max-w-none ${TILTS[i % TILTS.length]}`}
                  >
                    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/10">
                      <Link href={`/parts/${p.slug}`} className="block">
                        <span className="flex aspect-square items-center justify-center bg-soft p-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {image && <img src={image} alt={p.name} loading="lazy" className="h-full w-full object-contain" />}
                        </span>
                        <span className="block p-3.5">
                          <span className="block text-sm font-bold leading-snug">{p.name}</span>
                          {p.part_number && <span className="mt-0.5 block text-xs text-muted">Part no. {p.part_number}</span>}
                        </span>
                      </Link>
                      <div className="px-3.5 pb-3.5">
                        <AddToOrder part={{ slug: p.slug, name: p.name, part_number: p.part_number, thumbnail: image }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-12 text-center">
              <Link href="/parts" className="inline-flex items-center gap-2 font-bold text-brand hover:underline">
                See every part <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Machines wall ────────────────────────────────────────────────────── */}
      <section className="bg-night py-20 text-white" aria-labelledby="machines-heading">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Find parts by machine</p>
              <h2 id="machines-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Which press do <span className="serif text-[1.1em] font-normal text-amber">you</span> run?
              </h2>
            </div>
            <Link href="/machines" className="inline-flex items-center gap-2 font-bold text-brand hover:underline">
              All {MACHINES.length} machines <ArrowRight size={16} aria-hidden />
            </Link>
          </Reveal>
        </div>
        <ul className="mx-auto mt-10 flex max-w-6xl snap-x gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]">
          {featured.map((m, i) => (
            <li key={m.slug} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[31%]">
              <Reveal delay={i * 70} className="h-full">
                <Link
                  href={`/machines/${m.slug}`}
                  className="group relative flex h-72 flex-col overflow-hidden rounded-3xl border border-white/10 bg-panel p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand/70"
                >
                  <span className="pointer-events-none absolute -right-4 -top-8 text-[9rem] font-black leading-none text-white/[0.05] transition group-hover:text-brand/25">
                    {m.name.split(" ").pop()}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{m.brand}</span>
                  <span className="mt-1 text-4xl font-extrabold tracking-tight">{m.name}</span>
                  <span className="mt-3 text-sm text-white/65">{m.format || m.kind}</span>
                  <span className="mt-auto inline-flex items-center gap-2 font-bold">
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
        <section className="bg-cream px-4 py-20" aria-labelledby="categories-heading">
          <div className="mx-auto max-w-6xl">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">The register</p>
                <h2 id="categories-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                  Shop by <span className="serif text-[1.1em] font-normal text-brand">category</span>
                </h2>
              </div>
              <Link href="/categories" className="inline-flex items-center gap-2 font-bold text-brand hover:underline">
                See the full register <ArrowRight size={16} aria-hidden />
              </Link>
            </Reveal>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 9).map((c, i) => (
                <li key={c.id}>
                  <Reveal delay={(i % 3) * 70} className="h-full">
                    <Link
                      href={`/categories/${c.slug}`}
                      className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl hover:shadow-brand/10"
                    >
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-night text-2xl font-black text-white transition group-hover:bg-brand">
                        {c.code || c.name.charAt(0)}
                      </span>
                      <span className="min-w-0 flex-1 font-bold leading-snug">{c.name}</span>
                      <ArrowRight size={18} className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand" aria-hidden />
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── How ordering works ───────────────────────────────────────────────── */}
      <section className="bg-night px-4 py-20 text-white" aria-labelledby="how-heading">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Simple</p>
            <h2 id="how-heading" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
              How to <span className="serif text-[1.1em] font-normal text-amber">order</span>
            </h2>
          </Reveal>
          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: PackageSearch, title: "Find your parts", text: "Search by name or part number, or browse a category or your machine." },
              { icon: ClipboardList, title: "Send your order list", text: "Add what you need, enter your name and phone number, and press send." },
              { icon: ClipboardCheck, title: "Get your receipt", text: "You get an order receipt with a reference. We confirm availability and send a priced invoice." },
            ].map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 90} className="h-full">
                  <div className="relative h-full overflow-hidden rounded-3xl border border-white/10 bg-panel p-7">
                    <span className="absolute right-5 top-2 text-7xl font-black text-white/[0.06]" aria-hidden>{i + 1}</span>
                    <Icon className="relative text-brand" size={30} aria-hidden />
                    <h3 className="relative mt-5 text-xl font-bold">{title}</h3>
                    <p className="relative mt-1.5 text-white/65">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Closing call to action ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-night px-4 pb-0 pt-10 text-white">
        <div className="relative z-10 mx-auto max-w-4xl pb-40 text-center">
          <Reveal>
            <h2 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
              Cannot find <span className="serif ember-text text-[1.12em] font-normal">the part?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
              Tell us the machine and the part number, or send a photo. We will check and come back to you.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="shine inline-flex rounded-xl bg-brand px-7 py-4 font-bold transition hover:bg-brand-dark">
                Talk to us
              </Link>
              <Link href="/order" className="inline-flex rounded-xl border border-white/20 px-7 py-4 font-bold transition hover:bg-white/10">
                Open order list
              </Link>
            </div>
          </Reveal>
        </div>
        <div className="heat absolute inset-x-0 bottom-0 h-44" aria-hidden />
      </section>
    </>
  );
}
