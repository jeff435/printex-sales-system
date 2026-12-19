import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { PublicPart } from "@/lib/inventory";
import { mediaUrl } from "@/lib/inventory";
import QuickAdd from "@/components/QuickAdd";

// A product card like the phone app: a soft grey tile with the photo, an optional badge top-left
// ("20% off", "Online exclusive"), a round orange "+" bottom-right, then the name and part number.
// No price is shown on this site.
export default function AppCard({
  part,
  badge,
  badgeTone = "orange",
  index = 0,
}: {
  part: PublicPart;
  badge?: string | null;
  badgeTone?: "orange" | "green";
  index?: number;
}) {
  const image = mediaUrl(part.thumbnail_url);
  return (
    <li className="rise relative min-w-0" style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}>
      <div className="relative aspect-[1/0.9] overflow-hidden rounded-[1.75rem] bg-soft">
        <Link href={`/parts/${part.slug}`} aria-label={`${part.name}${part.part_number ? `, part number ${part.part_number}` : ""}`} className="flex h-full w-full items-center justify-center p-3">
          {image ? (
            // Plain <img>: the photos live on the inventory's host (no image-optimisation quota used).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full rounded-xl bg-white object-contain" />
          ) : (
            <ImageOff className="text-muted/50" size={36} aria-label="No photo yet" />
          )}
        </Link>
        {badge && (
          <span className={`pointer-events-none absolute left-3 top-3 max-w-[70%] truncate rounded-full px-3.5 py-1.5 text-sm font-bold text-white ${badgeTone === "green" ? "bg-emerald-800" : "bg-brand"}`}>
            {badge}
          </span>
        )}
        <div className="absolute bottom-2.5 right-2.5">
          <QuickAdd part={{ slug: part.slug, name: part.name, part_number: part.part_number, thumbnail: image }} />
        </div>
      </div>
      <h3 className="mt-2.5 break-words px-1 text-base font-semibold leading-snug">
        <Link href={`/parts/${part.slug}`}>{part.name}</Link>
      </h3>
      {part.part_number && <p className="px-1 text-sm text-muted">Part no. {part.part_number}</p>}
    </li>
  );
}
