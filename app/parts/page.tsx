import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getParts, flattenCategories } from "@/lib/inventory";
import PartCard from "@/components/PartCard";
import Pagination from "@/components/Pagination";
import SearchForm from "@/components/SearchForm";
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
  const flat = flattenCategories(categories);
  const activeCategory = categorySlug ? flat.find((c) => c.slug === categorySlug) : undefined;

  const items = result?.items ?? [];
  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/parts?${s}` : "/parts";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span> <span>All parts</span>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
        {q ? `Results for “${q}”` : activeCategory ? activeCategory.name : "All printing press spare parts"}
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_16rem] sm:items-end">
        <SearchForm defaultValue={q} category={categorySlug || undefined} />
        <form action="/parts" method="get">
          {q && <input type="hidden" name="q" value={q} />}
          <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">
            Category
          </label>
          <div className="flex gap-2">
            <select
              id="category"
              name="category"
              defaultValue={categorySlug}
              className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-3 text-base"
            >
              <option value="">All categories</option>
              {flat.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.parent_id ? "— " : ""}
                  {c.name}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded-xl border border-line px-4 py-3 font-semibold transition hover:border-brand hover:text-brand">
              Filter
            </button>
          </div>
        </form>
      </div>

      {result && (
        <p className="mt-6 text-sm text-muted" aria-live="polite">
          {result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"} found
        </p>
      )}

      {items.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <PartCard key={p.slug} part={p} />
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
  );
}
