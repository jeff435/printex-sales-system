"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ImageOff, Loader2, Search } from "lucide-react";
import type { PublicPart } from "@/lib/inventory";
import { formatKes } from "@/lib/format";

// Search box that shows matching parts while you type. It is still an ordinary form: without
// JavaScript (or if suggestions fail) pressing Search opens the full results page.
export default function InstantSearch({
  defaultValue = "",
  category,
  tone = "light",
}: {
  defaultValue?: string;
  category?: string;
  tone?: "light" | "dark";
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [items, setItems] = useState<PublicPart[]>([]);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // Ask for suggestions 220 ms after the visitor stops typing; cancel any answer that is now out of date.
  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setItems([]);
      setBusy(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setBusy(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        const data = (await res.json()) as { items?: PublicPart[]; total?: number };
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
      } catch {
        // cancelled or offline: keep whatever was shown
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  // Close the list when the visitor clicks elsewhere or presses Escape.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const showList = open && value.trim().length >= 2;
  const dark = tone === "dark";

  return (
    <div ref={wrap} className="relative w-full">
      <form action="/parts" method="get" role="search">
        <label htmlFor={id} className={`mb-1.5 block text-sm font-semibold ${dark ? "text-white" : ""}`}>
          Search by part name or part number
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              id={id}
              type="search"
              name="q"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              maxLength={100}
              placeholder="e.g. gripper, bearing, M2.184.1111"
              autoComplete="off"
              aria-expanded={showList}
              aria-controls={`${id}-list`}
              className="w-full rounded-xl border border-line bg-white px-4 py-3.5 pr-10 text-base text-ink outline-none transition focus:border-brand"
            />
            {busy && <Loader2 size={18} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted" aria-label="Searching" />}
          </div>
          {category && <input type="hidden" name="category" value={category} />}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-base font-semibold text-white transition hover:bg-brand-dark"
          >
            <Search size={18} aria-hidden /> Search
          </button>
        </div>
      </form>

      {showList && (
        <div
          id={`${id}-list`}
          className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-2xl shadow-black/20"
        >
          {items.length > 0 ? (
            <>
              <ul>
                {items.map((p) => {
                  const image = p.thumbnail_url;
                  return (
                    <li key={p.slug}>
                      <Link
                        href={`/parts/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-soft"
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-soft">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={image} alt="" loading="lazy" className="h-full w-full object-contain" />
                          ) : (
                            <ImageOff size={18} className="text-muted/60" aria-hidden />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{p.name}</span>
                          <span className="block truncate text-xs text-muted">
                            {p.part_number ? `Part no. ${p.part_number}` : p.category_name}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm font-bold">
                          {p.price_kes !== null ? formatKes(p.price_kes) : <span className="text-brand">Quote</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={`/parts?q=${encodeURIComponent(value.trim())}`}
                className="block border-t border-line bg-soft px-4 py-3 text-center text-sm font-semibold text-brand transition hover:bg-line"
              >
                See all {total.toLocaleString("en-KE")} results
              </Link>
            </>
          ) : (
            <p className="px-4 py-4 text-sm text-muted">
              {busy ? "Searching…" : "No quick matches. Press Search to look through everything, or ask us — we can often still supply it."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
