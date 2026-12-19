import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { Check } from "lucide-react";
import { getCategories, getParts, flattenCategories, recordEvent } from "@/lib/inventory";
import AppCard from "@/components/AppCard";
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
    title: q ? `Search: ${q}` : page > 1 ? `Every printing press spare part — page ${page}` : "Every printing press spare part",
    description:
      "Search our full list of printing press spare parts by name or part number. See photos and descriptions, then add what you need to your order.",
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
  // What people search for (and what finds nothing) shows up in the Sales website analytics. First page only.
  if (q.length >= 2 && page === 1 && result) after(() => recordEvent({ kind: "search", term: q, results: result.total }));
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
  const filterHref = (slug: string) => {
    const params = new URLSearchParams();
    if (slug) params.set("category", slug);
    if (q) params.set("q", q);
    const s = params.toString();
    return s ? `/parts?${s}` : "/parts";
  };
  const row = (on: boolean) =>
    `flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${on ? "bg-brand text-white" : "text-ink hover:bg-soft"}`;

  return (
    <div className="bg-white text-ink">
      <div className="mx-auto max-w-6xl px-4 pb-4 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span> <span className="text-ink/80">Search every part</span>
        </nav>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {q ? <>Results for “{q}”</> : activeCategory ? activeCategory.name : "Every part"}
        </h1>
        {result && (
          <p className="mt-1 text-muted" aria-live="polite">
            {result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"} found
          </p>
        )}
        <div className="mt-4 max-w-2xl">
          <InstantSearch tone="app" defaultValue={q} category={categorySlug || undefined} />
        </div>
      </div>

      {/* Filters on the left from desktop width, results on the right. */}
      <div className="pb-10 pt-4">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-[17rem_1fr]">
          {categories.length > 0 && (
            <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Filter by category">
              <details className="group rounded-3xl bg-soft p-2" open>
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-bold lg:pointer-events-none">
                  Category
                  <span className="text-ink/40 transition group-open:rotate-180 lg:hidden" aria-hidden>▾</span>
                </summary>
                <nav className="mt-1 max-h-[60vh] space-y-0.5 overflow-y-auto pr-1">
                  <Link href={filterHref("")} aria-current={!categorySlug ? "true" : undefined} className={row(!categorySlug)}>
                    <span>All categories</span>
                    {!categorySlug && <Check size={16} aria-hidden />}
                  </Link>
                  {categories.map((c) => {
                    const on = categorySlug === c.slug;
                    return (
                      <Link key={c.id} href={filterHref(c.slug)} aria-current={on ? "true" : undefined} className={row(on)}>
                        <span className="min-w-0 truncate">{c.name}</span>
                        {on && <Check size={16} aria-hidden />}
                      </Link>
                    );
                  })}
                </nav>
              </details>
            </aside>
          )}

          <div>
            {items.length > 0 ? (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3">
                {items.map((p, i) => (
                  <AppCard key={p.slug} part={p} index={i} />
                ))}
              </ul>
            ) : (
              // An empty list teaches what to do next.
              <div className="rounded-3xl bg-soft p-8">
                <p className="font-bold">{q ? `We could not find “${q}”.` : "No parts to show here yet."}</p>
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
        </div>
      </div>
    </div>
  );
}