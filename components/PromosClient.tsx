"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, BadgePercent, Check, ChevronDown, Search } from "lucide-react";
import type { PublicPromo } from "@/lib/inventory";
import AppCard from "@/components/AppCard";

type SortKey = "offer" | "name";
const SORTS: { value: SortKey; label: string }[] = [
  { value: "offer", label: "Offer order" },
  { value: "name", label: "Name A–Z" },
];

// The Promos screen: tabs for each offer, Sort and Categories filters, then the parts as cards
// with the offer's badge and a round "+" to add them to the basket.
export default function PromosClient({ promos }: { promos: PublicPromo[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("offer");
  const [category, setCategory] = useState<string>("");
  const [menu, setMenu] = useState<"" | "sort" | "cat">("");

  const rows = useMemo(() => {
    const seen = new Set<string>();
    const out: { part: PublicPromo["parts"][number]; badge: string }[] = [];
    for (const p of promos) {
      if (tab !== "all" && p.id !== tab) continue;
      for (const part of p.parts) {
        if (seen.has(part.slug)) continue;
        seen.add(part.slug);
        out.push({ part, badge: p.badge ?? p.title });
      }
    }
    return out;
  }, [promos, tab]);

  const categories = useMemo(
    () => Array.from(new Set(rows.map((r) => r.part.category_name).filter((c): c is string => Boolean(c)))).sort(),
    [rows],
  );

  const shown = useMemo(() => {
    const list = category ? rows.filter((r) => r.part.category_name === category) : rows.slice();
    if (sort === "name") list.sort((a, b) => a.part.name.localeCompare(b.part.name));
    return list;
  }, [rows, category, sort]);

  const chip = (open: boolean, active: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-5 py-3 text-base font-semibold transition ${active ? "bg-brand/15 text-brand-dark" : "bg-soft text-ink"} ${open ? "ring-2 ring-brand" : ""}`;

  return (
    <div className="bg-white text-ink">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-4">
        {/* Title row */}
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} aria-label="Go back" className="flex h-12 w-12 items-center justify-center rounded-full bg-soft transition hover:bg-line">
            <ArrowLeft size={22} aria-hidden />
          </button>
          <h1 className="text-2xl font-extrabold tracking-tight">Promos</h1>
          <Link href="/parts" aria-label="Search all parts" className="flex h-12 w-12 items-center justify-center rounded-full bg-soft transition hover:bg-line">
            <Search size={22} aria-hidden />
          </Link>
        </div>

        {promos.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand/15 text-brand">
              <BadgePercent size={38} aria-hidden />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold">No offers right now</h2>
            <p className="mt-2 text-muted">When we put parts on offer they appear here. In the meantime you can browse everything and send a basket.</p>
            <Link href="/categories" className="mt-6 inline-flex rounded-full bg-brand px-8 py-4 text-lg font-bold text-white transition hover:bg-brand-dark">Browse categories</Link>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div role="tablist" aria-label="Offers" className="no-bar -mx-4 mt-4 flex gap-7 overflow-x-auto border-b border-line px-4">
              {[{ id: "all", title: "All" }, ...promos.map((p) => ({ id: p.id, title: p.title }))].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => {
                    setTab(t.id);
                    setCategory("");
                  }}
                  className={`relative shrink-0 whitespace-nowrap pb-3 pt-2 text-lg transition ${tab === t.id ? "font-bold text-brand" : "text-ink/60 hover:text-ink"}`}
                >
                  {t.title}
                  {tab === t.id && <span className="absolute inset-x-0 -bottom-px h-1 rounded-full bg-brand" aria-hidden />}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="relative mt-4 flex flex-wrap gap-3">
              <div className="relative">
                <button type="button" aria-haspopup="listbox" aria-expanded={menu === "sort"} onClick={() => setMenu(menu === "sort" ? "" : "sort")} className={chip(menu === "sort", sort !== "offer")}>
                  Sort <ChevronDown size={18} aria-hidden />
                </button>
                {menu === "sort" && (
                  <ul role="listbox" aria-label="Sort by" className="absolute left-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-2xl bg-white p-1.5 shadow-2xl shadow-black/15 ring-1 ring-line">
                    {SORTS.map((s) => (
                      <li key={s.value}>
                        <button type="button" role="option" aria-selected={sort === s.value} onClick={() => { setSort(s.value); setMenu(""); }} className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-semibold transition hover:bg-soft">
                          {s.label} {sort === s.value && <Check size={16} className="text-brand" aria-hidden />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="relative">
                <button type="button" aria-haspopup="listbox" aria-expanded={menu === "cat"} onClick={() => setMenu(menu === "cat" ? "" : "cat")} className={chip(menu === "cat", Boolean(category))}>
                  {category || "Categories"} <ChevronDown size={18} aria-hidden />
                </button>
                {menu === "cat" && (
                  <ul role="listbox" aria-label="Category" className="absolute left-0 top-full z-20 mt-2 max-h-72 w-72 max-w-[85vw] overflow-auto rounded-2xl bg-white p-1.5 shadow-2xl shadow-black/15 ring-1 ring-line">
                    {["", ...categories].map((c) => (
                      <li key={c || "all"}>
                        <button type="button" role="option" aria-selected={category === c} onClick={() => { setCategory(c); setMenu(""); }} className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left font-semibold transition hover:bg-soft">
                          <span>{c || "All categories"}</span> {category === c && <Check size={16} className="shrink-0 text-brand" aria-hidden />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {(category || sort !== "offer") && (
                <button type="button" onClick={() => { setCategory(""); setSort("offer"); }} className="px-2 text-base font-semibold text-brand hover:underline">
                  Clear filters
                </button>
              )}
            </div>

            {/* The cards */}
            {shown.length > 0 ? (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4">
                {shown.map(({ part, badge }, i) => (
                  <AppCard key={part.slug} part={part} badge={badge} index={i} />
                ))}
              </ul>
            ) : (
              <p className="mt-10 rounded-2xl bg-soft p-6 text-center text-muted">
                Nothing in that category for this offer. <button type="button" onClick={() => setCategory("")} className="font-bold text-brand hover:underline">Show all categories</button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
