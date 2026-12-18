import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { getCategories, getParts, flattenCategories } from "@/lib/inventory";
import PartCard from "@/components/PartCard";
import Pagination from "@/components/Pagination";
import InstantSearch from "@/components/InstantSearch";
import EnquiryButtons from "@/components/EnquiryButtons";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const page = Math.max(1, parseInt(first(sp.page), 10) || 1);
  // Search results are not pages worth indexing (endless thin variations); the plain list is.
  const searching = Boolean(q || first(sp.category));
  return {
    title: q ? `Search: ${q}` : page > 1 ? `All printing press spare parts — page ${page}` : "All printing press spare parts",
    description:
      "Browse our full list of printing press spare parts. Search by part name or part number and request a quote.",
    alternates: { canonical: page > 1 && !searching ? `/parts?page=${page}` : "/parts" },
    robots: searching ? { index: false, follow: true } : undefined,
  };
}

export default async function PartsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  const categorySlug = first(sp.category).trim().slice(0, 200);
  const page = Math.max(1, Math.min(10000, parseInt(first(sp.page), 10) || 1));

  const [categories, result] = await Promise.all([
    getCategories(),
    getParts({ search: q, category: categorySlug || undefined, page, limit: 24 }),
  ]);
  const activeCategory = categorySlug ? flattenCategories(categories).find((c) => c.slug === categorySlug) : undefined;

  const items = result?.items ?? [];
  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/parts?${s}` : "/parts";
  };
  const chipHref = (slug: string) => {
    const params = new URLSearchParams();
    if (slug) params.set("category", slug);
    if (q) params.set("q", q);
    const s = params.toString();
    return s ? `/parts?${s}` : "/parts";
  };
  const chip = (on: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
      on ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand hover:text-brand"
    }`;

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="drift pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-12">
          <nav aria-label="Breadcrumb" className="text-sm text-white/60">
            <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span> <span>All parts</span>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {q ? `Results for “${q}”` : activeCategory ? activeCategory.name : "All printing press spare parts"}
          </h1>
          {result && (
            <p className="mt-2 text-white/70" aria-live="polite">
              {result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"} found
            </p>
          )}
          <div className="mt-6 max-w-2xl rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
            <InstantSearch tone="dark" defaultValue={q} category={categorySlug || undefined} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {categories.length > 0 && (
          <nav aria-label="Filter by category" className="-mx-4 overflow-x-auto px-4 pb-2">
            <ul className="flex gap-2 whitespace-nowrap">
              <li>
                <Link href={chipHref("")} aria-current={!categorySlug ? "true" : undefined} className={chip(!categorySlug)}>
                  {!categorySlug && <Check size={14} aria-hidden />} All
                </Link>
              </li>
              {categories.map((c) => {
                const on = categorySlug === c.slug;
                return (
                  <li key={c.id}>
                    <Link href={chipHref(c.slug)} aria-current={on ? "true" : undefined} className={chip(on)}>
                      {on && <Check size={14} aria-hidden />}
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {items.length > 0 ? (
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((p, i) => (
              <PartCard key={p.slug} part={p} index={i} />
            ))}
          </ul>
        ) : (
          // An empty list teaches what to do next.
          <div className="mt-6 rounded-2xl border border-dashed border-line p-8">
            <p className="font-semibold">{q ? `We could not find “${q}”.` : "No parts to show here yet."}</p>
            <p className="prose-lines mt-1 text-muted">
              Try a shorter word or just the part number, or{" "}
              <Link href="/parts" className="font-semibold text-brand hover:underline">clear the search</Link>. If the part is not
              listed, we can often still supply it — ask us.
            </p>
            <div className="mt-4">
              <EnquiryButtons partName={q || undefined} size="small" />
            </div>
          </div>
        )}

        <Pagination page={result?.page ?? 1} pages={result?.pages ?? 1} hrefFor={hrefFor} />
      </div>
    </>
  );
}
