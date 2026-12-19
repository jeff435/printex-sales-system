import type { Metadata } from "next";
import Link from "next/link";
import { Bell, ChevronRight, MapPin, PackageSearch } from "lucide-react";
import { getCategories, getParts, getPromos, mediaUrl } from "@/lib/inventory";
import { SITE, SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import AppCard from "@/components/AppCard";
import ModeToggle from "@/components/ModeToggle";
import HomeBanners, { type Banner } from "@/components/HomeBanners";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Printing Press Spare Parts in Nairobi, Kenya` },
  description:
    "Spare parts for Heidelberg Speedmaster SM 74, CD 74, SM 52, GTO and more. Search by part name or number, scan a code, fill a basket and send it to us for a priced invoice.",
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

const NEWS = "Order from your phone: we confirm your parts, then send them by bike or you collect.";

export default async function HomePage() {
  const [categories, latest, promos] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 8 }).catch(() => null),
    getPromos(),
  ]);
  const parts = latest?.items ?? [];

  // A shelf per category, like a shop's aisles: the first two categories, four parts each.
  const aisles = await Promise.all(
    categories.slice(0, 2).map(async (c) => ({
      category: c,
      parts: (await getParts({ category: c.slug, limit: 4 }, { tries: 2 }).catch(() => null))?.items ?? [],
    })),
  );

  // Offers from the inventory come first, then the standing banners.
  const banners: Banner[] = [
    ...promos.slice(0, 4).map((p, i): Banner => ({
      key: `promo-${p.id}`,
      href: "/promos",
      kicker: p.badge ?? "On offer",
      title: p.title,
      text: p.blurb ?? undefined,
      cta: "See the offer",
      tone: (["orange", "navy", "teal", "gold"] as const)[i % 4],
    })),
    { key: "scan", href: "/parts", kicker: "Scan to find", title: "Scan the code on a part and it opens straight away", cta: "Find a part", tone: "navy" },
    { key: "order", href: "/order", kicker: "No WhatsApp needed", title: "Send your basket and follow it all the way to your door", cta: "Open basket", tone: "gold" },
    { key: "source", href: "/contact", kicker: "Not in stock?", title: "If we do not have it, we can source it for you", cta: "Ask us", tone: "teal" },
  ];

  const promoParts = promos.flatMap((p) => p.parts.map((part) => ({ part, badge: p.badge ?? p.title }))).slice(0, 6);

  return (
    <div className="bg-white text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }} />

      {/* ── Top banner: a slow ticker with a scalloped edge ─────────────────── */}
      <div aria-hidden={false}>
        <div className="marquee overflow-hidden bg-peach py-3 text-sm text-peach-ink sm:text-base">
          <p className="sr-only">{NEWS}</p>
          <div className="marquee-track" aria-hidden>
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className="shrink-0 whitespace-nowrap px-10">{NEWS}</span>
            ))}
          </div>
        </div>
        <div className="scallop-edge" aria-hidden />
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-4 pt-5">
        {/* ── Delivery choice ─────────────────────────────────────────────── */}
        <div className="mx-auto max-w-xl">
          <ModeToggle />
        </div>

        {/* ── Location + track ────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-lg font-medium">
            <MapPin size={20} className="text-brand" aria-hidden /> {SITE.address.city}, {SITE.address.country}
          </p>
          <Link href="/track" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-base font-bold text-white transition hover:bg-brand-dark">
            <PackageSearch size={20} aria-hidden /> Track order
          </Link>
        </div>

        {/* ── Search with the QR scanner, and the offers bell ─────────────── */}
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <InstantSearch tone="app" />
          </div>
          <Link href="/promos" aria-label="See offers" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-soft hover:text-brand">
            <Bell size={26} aria-hidden />
          </Link>
        </div>

        {/* ── Banners ─────────────────────────────────────────────────────── */}
        <HomeBanners banners={banners} />

        {/* ── Top categories ──────────────────────────────────────────────── */}
        {categories.length > 0 && (
          <section aria-labelledby="top-cats" className="pt-2">
            <div className="flex items-end justify-between gap-3">
              <h2 id="top-cats" className="text-2xl font-extrabold tracking-tight">Top Categories</h2>
              <Link href="/categories" className="inline-flex items-center gap-0.5 text-sm font-bold text-brand hover:underline">
                See all <ChevronRight size={16} aria-hidden />
              </Link>
            </div>
            <ul className="mt-4 grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-6 lg:grid-cols-8">
              {categories.slice(0, 8).map((c) => {
                const image = mediaUrl(c.image_url);
                return (
                  <li key={c.id}>
                    <Link href={`/categories/${c.slug}`} className="group flex flex-col items-center gap-2 text-center">
                      <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl bg-[#faf1e6] p-2 transition group-hover:bg-[#f7e4cd]">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={image} alt="" loading="lazy" className="h-full w-full object-contain" />
                        ) : (
                          <span className="text-3xl font-extrabold text-brand" aria-hidden>{c.name.slice(0, 1)}</span>
                        )}
                      </span>
                      <span className="text-xs font-semibold leading-tight sm:text-sm">{c.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* ── Promos ──────────────────────────────────────────────────────── */}
        {promoParts.length > 0 && (
          <section aria-labelledby="promo-head" className="pt-2">
            <div className="flex items-end justify-between gap-3">
              <h2 id="promo-head" className="text-2xl font-extrabold tracking-tight">Promos</h2>
              <Link href="/promos" className="inline-flex items-center gap-0.5 text-sm font-bold text-brand hover:underline">
                See all <ChevronRight size={16} aria-hidden />
              </Link>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
              {promoParts.map(({ part, badge }, i) => (
                <AppCard key={`${part.slug}-${i}`} part={part} badge={badge} index={i} />
              ))}
            </ul>
          </section>
        )}

        {/* ── Parts you can order now ─────────────────────────────────────── */}
        <section aria-labelledby="parts-head" className="pt-2">
          <div className="flex items-end justify-between gap-3">
            <h2 id="parts-head" className="text-2xl font-extrabold tracking-tight">Parts you can order now</h2>
            <Link href="/parts" className="inline-flex items-center gap-0.5 text-sm font-bold text-brand hover:underline">
              See all <ChevronRight size={16} aria-hidden />
            </Link>
          </div>
          {parts.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
              {parts.map((p, i) => (
                <AppCard key={p.slug} part={p} index={i} />
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl bg-soft p-6 text-muted">
              Our parts list is waking up. Refresh in a moment, or <Link href="/contact" className="font-bold text-brand hover:underline">contact us</Link> and we will help you directly.
            </p>
          )}
        </section>

        {/* ── A shelf for each of the first categories ────────────────────── */}
        {aisles
          .filter((a) => a.parts.length > 0)
          .map(({ category, parts: shelf }) => (
            <section key={category.id} aria-label={category.name} className="pt-2">
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight">{category.name}</h2>
                <Link href={`/categories/${category.slug}`} className="inline-flex items-center gap-0.5 text-sm font-bold text-brand hover:underline">
                  See all <ChevronRight size={16} aria-hidden />
                </Link>
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
                {shelf.map((p, i) => (
                  <AppCard key={p.slug} part={p} index={i} />
                ))}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}
