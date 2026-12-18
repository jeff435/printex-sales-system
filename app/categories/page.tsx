import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories } from "@/lib/inventory";
import { clip } from "@/lib/format";
import InstantSearch from "@/components/InstantSearch";
import Reveal from "@/components/Reveal";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "Categories — printing press spare parts",
  description:
    "Every category of printing press spare parts we supply: pick a category, see the parts with photos, part numbers and descriptions, and add what you need to your order.",
  alternates: { canonical: "/categories" },
};

export const revalidate = 600;

export default async function CategoriesPage() {
  const categories = await getCategories().catch(() => []);

  return (
    <div className="bg-cream pb-24 pt-36">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">The register</p>
        <h1 className="mt-3 text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-8xl">
          Pick a <span className="serif text-[1.1em] font-normal text-brand">category.</span>
        </h1>
        <p className="prose-lines mt-5 text-lg text-muted">
          Every part in our catalogue lives in one of these. Open a category to see the parts, or search across all of them.
        </p>
        <div className="mt-8 max-w-2xl rounded-2xl bg-night p-4">
          <InstantSearch tone="dark" />
        </div>

        {categories.length > 0 ? (
          <ol className="mt-16 divide-y divide-ink/10 border-y border-ink/10">
            {categories.map((c, i) => (
              <li key={c.id}>
                <Reveal>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="group relative grid items-center gap-x-6 gap-y-2 py-7 transition-all duration-300 hover:bg-night hover:px-6 hover:text-white sm:grid-cols-[5rem_1fr_auto]"
                  >
                    <span className="serif text-5xl text-ink/25 transition group-hover:text-brand sm:text-6xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-2xl font-extrabold tracking-tight sm:text-4xl">{c.name}</span>
                      {clip(c.description, 120) && (
                        <span className="mt-1 block max-w-2xl text-muted transition group-hover:text-white/65">{clip(c.description, 120)}</span>
                      )}
                      {c.children.length > 0 && (
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {c.children.slice(0, 6).map((k) => (
                            <span key={k.id} className="rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold transition group-hover:border-white/25">
                              {k.name}
                            </span>
                          ))}
                          {c.children.length > 6 && (
                            <span className="rounded-full px-2 py-1 text-xs font-semibold text-muted">+{c.children.length - 6} more</span>
                          )}
                        </span>
                      )}
                    </span>
                    <span className="hidden h-14 w-14 items-center justify-center rounded-full border border-ink/15 transition group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-white sm:flex">
                      <ArrowUpRight size={24} aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-12 rounded-2xl border border-dashed border-ink/20 p-8">
            <p className="font-bold">The categories are loading.</p>
            <p className="prose-lines mt-1 text-muted">
              Our stock system is starting up after a rest. Refresh in a minute, search above, or ask us directly.
            </p>
            <div className="mt-4">
              <EnquiryButtons size="small" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
