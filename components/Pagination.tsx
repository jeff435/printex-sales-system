import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Plain links (no JavaScript needed), so every page of results is reachable by visitors and by Google.
export default function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  if (pages <= 1) return null;
  const btn = "inline-flex items-center gap-1 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-brand hover:bg-brand";
  return (
    <nav aria-label="Pages of results" className="mt-10 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={btn}>
          <ChevronLeft size={16} aria-hidden /> Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-white/60">
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={btn}>
          Next <ChevronRight size={16} aria-hidden />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
