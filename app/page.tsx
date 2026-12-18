import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, MessageCircle, PackageSearch } from "lucide-react";
import { getCategories, getParts } from "@/lib/inventory";
import { SITE } from "@/lib/site";
import PartCard from "@/components/PartCard";
import SearchForm from "@/components/SearchForm";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Printing Press Spare Parts in Nairobi, Kenya` },
  description:
    "Find genuine printing press spare parts — valves, cylinders, bearings, grippers and more. Search by part number, see what is in stock, and request a quote.",
  alternates: { canonical: "/" },
};

// The home page is built ahead of time. If the inventory happens to be asleep or down at that
// moment it must not fail the whole deploy, so it shows what it has and rebuilds itself
// every 5 minutes until the inventory answers.
export const revalidate = 300;

export default async function HomePage() {
  const [categories, latest] = await Promise.all([
    getCategories().catch(() => []),
    getParts({ limit: 8 }).catch(() => null),
  ]);
  const parts = latest?.items ?? [];

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Printing press spare parts in Nairobi, Kenya
          </h1>
          <p className="prose-lines mt-4 text-lg text-white/75">
            Genuine valves, cylinders, bearings, grippers and more. Search by part name or part number, see what is in
            stock, and ask us for a quote.
          </p>
          <div className="mt-8 max-w-2xl rounded-2xl bg-white p-4 text-ink sm:p-5">
            <SearchForm large />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/parts"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-dark"
            >
              Browse all parts <ArrowRight size={18} aria-hidden />
            </Link>
            <Link href="/contact" className="rounded-xl border border-white/30 px-5 py-3 font-semibold transition hover:bg-white/10">
              Request a quote
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="text-2xl font-bold tracking-tight">
            Shop by category
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/categories/${c.slug}`}
                  className="flex h-full items-center justify-between gap-3 rounded-2xl border border-line p-4 font-semibold transition hover:border-brand hover:text-brand"
                >
                  <span>{c.name}</span>
                  <ArrowRight size={18} className="shrink-0" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="parts-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="parts-heading" className="text-2xl font-bold tracking-tight">
            Parts we supply
          </h2>
          <Link href="/parts" className="text-sm font-semibold text-brand hover:underline">
            See all {latest?.total ? latest.total.toLocaleString("en-KE") : ""} parts
          </Link>
        </div>
        {parts.length > 0 ? (
          <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {parts.map((p) => (
              <PartCard key={p.slug} part={p} />
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-line p-8 text-muted">
            Our parts list is being updated. Please check back shortly, or contact us and we will help you directly.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-2xl font-bold tracking-tight">
          How to order
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: PackageSearch, title: "1. Find your part", text: "Search by name or part number, or browse a category." },
            { icon: MessageCircle, title: "2. Ask for a quote", text: "Send us the part with one tap. We reply with the price and availability." },
            { icon: ClipboardList, title: "3. Confirm your order", text: "Once you agree, we prepare your order and invoice." },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-line p-5">
              <Icon className="text-brand" size={26} aria-hidden />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-14 max-w-6xl px-4">
        <div className="rounded-3xl bg-soft p-8 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight">Cannot find the part you need?</h2>
          <p className="prose-lines mt-2 text-muted">
            Tell us the machine and the part number, or send a photo. We will check and come back to you.
          </p>
          <div className="mt-5">
            <EnquiryButtons />
          </div>
        </div>
      </section>
    </>
  );
}
