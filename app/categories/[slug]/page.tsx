import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { flattenCategories, getCategories, getParts } from "@/lib/inventory";
import { clip } from "@/lib/format";
import { SITE } from "@/lib/site";
import AppCard from "@/components/AppCard";
import Pagination from "@/components/Pagination";
import EnquiryButtons from "@/components/EnquiryButtons";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const pageOf = (v: string | string[] | undefined) =>
  Math.max(1, Math.min(10000, parseInt((Array.isArray(v) ? v[0] : v) ?? "", 10) || 1));

async function findCategory(slug: string) {
  return flattenCategories(await getCategories()).find((c) => c.slug === slug);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = pageOf((await searchParams).page);
  const category = await findCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  return {
    title: page > 1 ? `${category.name} spare parts — page ${page}` : `${category.name} spare parts`,
    description:
      clip(category.description) ||
      `Browse ${category.name} printing press spare parts from ${SITE.name} in Nairobi, Kenya. See photos, part numbers and descriptions, and add what you need to your order.`,
    alternates: { canonical: page > 1 ? `/categories/${category.slug}?page=${page}` : `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = pageOf((await searchParams).page);
  const category = await findCategory(slug);
  if (!category) notFound();

  const result = await getParts({ category: category.slug, page, limit: 24 });
  const items = result?.items ?? [];
  return (
    <div className="bg-white pb-10 text-ink">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
          <Link href="/categories" className="hover:text-brand">Categories</Link> <span aria-hidden>/</span>{" "}
          <span className="text-ink/80">{category.name}</span>
        </nav>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{category.name}</h1>
        {category.description && <p className="prose-lines mt-2 text-muted">{category.description}</p>}
        {result && (
          <p className="mt-2 text-muted" aria-live="polite">
            {result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"}
          </p>
        )}
        {category.children.length > 0 && (
          <ul className="no-bar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
            {category.children.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link href={`/categories/${c.slug}`} className="inline-block whitespace-nowrap rounded-full bg-soft px-5 py-3 text-sm font-semibold transition hover:bg-brand hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6">
          {items.length > 0 ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p, i) => (
                <AppCard key={p.slug} part={p} index={i} />
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl bg-soft p-8">
              <p className="font-bold">No parts listed in this category yet.</p>
              <p className="prose-lines mt-1 text-muted">
                Try <Link href="/parts" className="font-semibold text-brand hover:underline">searching every part</Link>, or tell us what you need and we will check.
              </p>
              <div className="mt-4">
                <EnquiryButtons partName={category.name} size="small" />
              </div>
            </div>
          )}

          <Pagination
            page={result?.page ?? 1}
            pages={result?.pages ?? 1}
            hrefFor={(p) => (p > 1 ? `/categories/${category.slug}?page=${p}` : `/categories/${category.slug}`)}
          />
        </div>
      </div>
    </div>
  );
}