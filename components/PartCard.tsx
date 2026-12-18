import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { PublicPart } from "@/lib/inventory";
import { mediaUrl } from "@/lib/inventory";
import { formatKes } from "@/lib/format";
import AvailabilityBadge from "@/components/AvailabilityBadge";

export default function PartCard({ part, index = 0 }: { part: PublicPart; index?: number }) {
  const image = mediaUrl(part.thumbnail_url);
  return (
    <li
      className="rise group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl hover:shadow-brand/10"
      style={{ animationDelay: `${Math.min(index, 14) * 45}ms` }}
    >
      <div className="flex aspect-square items-center justify-center bg-soft p-3">
        {image ? (
          // Plain <img>: the photos live on the inventory's host, and this keeps the site free of
          // image-optimisation quotas.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={`${part.name}${part.part_number ? ` — part number ${part.part_number}` : ""}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain"
          />
        ) : (
          <ImageOff className="text-muted/50" size={36} aria-label="No photo yet" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {part.category_name && <p className="text-xs font-medium uppercase tracking-wide text-muted">{part.category_name}</p>}
        <h3 className="text-base font-semibold leading-snug">
          {/* The whole card is the link: this stretches over it. */}
          <Link href={`/parts/${part.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {part.name}
          </Link>
        </h3>
        {part.part_number && <p className="text-sm text-muted">Part no. {part.part_number}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-base font-bold">
            {part.price_kes !== null ? formatKes(part.price_kes) : <span className="text-sm font-semibold text-brand">Request a quote</span>}
          </span>
          <AvailabilityBadge value={part.availability} />
        </div>
      </div>
    </li>
  );
}
