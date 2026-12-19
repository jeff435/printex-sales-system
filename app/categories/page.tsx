import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCategories, mediaUrl } from "@/lib/inventory";
import { clip } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "Categories — printing press spare parts",
  description:
    "Every category of printing press spare parts we supply: pick a category, see the parts with photos, part numbers and descriptions, and add what you need to your basket.",
  alternates: { canonical: "/categories" },
};

export const revalidate = 600;

export default async function CategoriesPage() {
  const categories = await getCategories().catch(() => []);

  return (
    <div className="bg-white pb-10 text-ink">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Categories</h1>
        <div className="mt-4 max-w-2xl">
          <InstantSearch tone="app" />
        </div>

        {categories.length > 0 ? (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => {
              const image = mediaUrl(c.image_url);
              return (
                <li key={c.id}>
                  <Link href={`/categories/${c.slug}`} className="group flex h-full flex-col rounded-[1.75rem] bg-soft p-3 transition hover:bg-[#f0e6d8]">
                    <span className="flex aspect-[1/0.8] items-center justify-center overflow-hidden rounded-3xl bg-[#faf1e6] p-3">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt="" loading="lazy" className="h-full w-full object-contain" />
                      ) : (
                        <span className="text-5xl font-extrabold text-brand" aria-hidden>{c.name.slice(0, 1)}</span>
                      )}
                    </span>
                    <span className="mt-3 flex items-start justify-between gap-2 px-1">
                      <span className="min-w-0">
                        <span className="block break-words text-base font-bold leading-snug">{c.name}</span>
                        {clip(c.description, 70) && <span className="mt-0.5 block text-sm text-muted">{clip(c.description, 70)}</span>}
                        {c.children.length > 0 && <span className="mt-1 block text-sm font-semibold text-brand">{c.children.length} sub-categories</span>}
                      </span>
                      <ChevronRight size={20} className="mt-0.5 shrink-0 text-ink/40 transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-10 rounded-3xl bg-soft p-8">
            <p className="font-bold">The categories are loading.</p>
            <p className="prose-lines mt-1 text-muted">Our stock system is starting up after a rest. Refresh in a minute, search above, or ask us directly.</p>
            <div className="mt-4">
              <EnquiryButtons size="small" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
