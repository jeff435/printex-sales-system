import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { flattenCategories, getCategories, getParts } from "@/lib/inventory";
import { clip } from "@/lib/format";
import { SITE } from "@/lib/site";
import PartCard from "@/components/PartCard";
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
  const initial = (category.code || category.name.charAt(0)).toUpperCase();

  return (
    <>
      {/* Each category gets a banner dominated by its own giant letter. */}
      <section className="relative overflow-hidden bg-night pb-14 pt-36 text-white">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div className="drift pointer-events-none absolute -right-10 -top-10 h-80 w-80 rounded-full bg-brand/30 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-16 right-2 select-none text-[18rem] font-black leading-none text-white/[0.06] sm:text-[24rem]" aria-hidden>
          {initial}
        </span>
        <div className="relative mx-auto max-w-6xl px-4">
          <nav aria-label="Breadcrumb" className="text-sm text-white/55">
            <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/categories" className="hover:text-brand">Categories</Link> <span aria-hidden>/</span>{" "}
            <span className="text-white/80">{category.name}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">{category.name}</h1>
          {category.description && <p className="prose-lines mt-4 text-lg text-white/70">{category.description}</p>}
          {result && (
            <p className="mt-5 inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-bold" aria-live="polite">
              {result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"}
            </p>
          )}
          {category.children.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {category.children.map((c) => (
                <li key={c.id}>
                  <Link href={`/categories/${c.slug}`} className="inline-block rounded-full border border-white/20 px-4 py-2 text-sm font-semibold transition hover:border-brand hover:bg-brand">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="bg-night pb-24 pt-10 text-white">
        <div className="mx-auto max-w-6xl px-4">
          {items.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p, i) => (
                <PartCard key={p.slug} part={p} index={i} />
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/25 p-8">
              <p className="font-bold">No parts listed in this category yet.</p>
              <p className="prose-lines mt-1 text-white/65">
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
    </>
  );
}
