import type { Availability } from "@/lib/inventory";

/** KES cents -> "KSh 12,400" (".50" only when there are cents). */
export function formatKes(cents: number): string {
  const value = cents / 100;
  return (
    "KSh " +
    value.toLocaleString("en-KE", {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: "In stock",
  limited: "Limited stock",
  on_request: "Available on request",
};

/** schema.org availability values for Google's product results. */
export const AVAILABILITY_SCHEMA: Record<Availability, string> = {
  in_stock: "https://schema.org/InStock",
  limited: "https://schema.org/LimitedAvailability",
  on_request: "https://schema.org/BackOrder",
};

/** JSON for a <script type="application/ld+json"> tag; "<" is escaped so text can never close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** First sentence-ish chunk of text, for meta descriptions (about 155 characters, no mid-word cut). */
export function clip(text: string | null | undefined, max = 155): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:\-–—\s]+$/, "") + "…";
}
