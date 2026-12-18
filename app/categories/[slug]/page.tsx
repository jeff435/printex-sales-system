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
      `Browse ${category.name} printing press spare parts from ${SITE.name} in Nairobi, Kenya. See part numbers and availability, and request a quote.`,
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
        <Link href="/parts" className="hover:text-brand">All parts</Link> <span aria-hidden>/</span> <span>{category.name}</span>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{category.name}</h1>
      {category.description && <p className="prose-lines mt-2 text-muted">{category.description}</p>}

      {category.children.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {category.children.map((c) => (
            <li key={c.id}>
              <Link href={`/categories/${c.slug}`} className="inline-block rounded-full border border-line px-3.5 py-1.5 text-sm font-semibold transition hover:border-brand hover:text-brand">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result && <p className="mt-6 text-sm text-muted">{result.total.toLocaleString("en-KE")} {result.total === 1 ? "part" : "parts"}</p>}

      {items.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <PartCard key={p.slug} part={p} />
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-8">
          <p className="font-semibold">No parts listed in this category yet.</p>
          <p className="prose-lines mt-1 text-muted">
            Try <Link href="/parts" className="font-semibold text-brand hover:underline">all parts</Link>, or tell us what you need and we will check.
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
  );
}
