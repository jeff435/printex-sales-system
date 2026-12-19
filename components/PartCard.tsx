import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { PublicPart } from "@/lib/inventory";
import { mediaUrl } from "@/lib/inventory";
import { clip } from "@/lib/format";
import AddToOrder from "@/components/AddToOrder";

// A part: photo, name, part number and a short description. No price is shown anywhere on this
// site; ordering means adding the part to the order list.
// tone "glass" is for dark pages (frosted card); "light" is for pale pages (white card).
export default function PartCard({
  part,
  index = 0,
  tone = "glass",
}: {
  part: PublicPart;
  index?: number;
  tone?: "glass" | "light";
}) {
  const image = mediaUrl(part.thumbnail_url);
  const blurb = clip(part.short_description, 90);
  const glass = tone === "glass";
  return (
    <li
      className={`rise group relative flex flex-col overflow-hidden rounded-3xl border transition duration-300 hover:-translate-y-1.5 ${
        glass
          ? "border-white/10 bg-white/[0.06] text-white backdrop-blur-md hover:border-brand/60 hover:bg-white/10 hover:shadow-2xl hover:shadow-brand/20"
          : "border-line bg-white hover:border-brand/60 hover:shadow-2xl hover:shadow-brand/15"
      }`}
      style={{ animationDelay: `${Math.min(index, 14) * 45}ms` }}
    >
      <div className={`zoom-img relative m-2 flex aspect-square items-center justify-center overflow-hidden rounded-2xl p-2 sm:p-3 ${glass ? "bg-white" : "bg-soft"}`}>
        {image ? (
          // Plain <img>: the photos live on the inventory's host, and this keeps the site free of
          // image-optimisation quotas.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={`${part.name}${part.part_number ? ` — part number ${part.part_number}` : ""}`}
            loading="lazy"
            decoding="async"
            className="relative h-full w-full object-contain"
          />
        ) : (
          <ImageOff className="text-muted/50" size={36} aria-label="No photo yet" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
        {part.category_name && <p className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-brand">{part.category_name}</p>}
        <h3 className="break-words text-sm font-bold leading-snug sm:text-base">
          {/* The whole card is the link: this stretches over it. The Add button sits above it. */}
          <Link href={`/parts/${part.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {part.name}
          </Link>
        </h3>
        {part.part_number && <p className={`text-sm font-medium ${glass ? "text-white/60" : "text-muted"}`}>Part no. {part.part_number}</p>}
        {blurb && <p className={`hidden text-sm leading-snug sm:block ${glass ? "text-white/60" : "text-muted"}`}>{blurb}</p>}
        <div className="mt-auto pt-3">
          <AddToOrder
            tone={tone}
            part={{ slug: part.slug, name: part.name, part_number: part.part_number, thumbnail: image }}
          />
        </div>
      </div>
    </li>
  );
}
