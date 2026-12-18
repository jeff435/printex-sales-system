import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageOff } from "lucide-react";
import { getPart, mediaUrl } from "@/lib/inventory";
import { AVAILABILITY_SCHEMA, clip, formatKes, jsonLd } from "@/lib/format";
import { SITE, SITE_URL } from "@/lib/site";
import AvailabilityBadge from "@/components/AvailabilityBadge";
import EnquiryButtons from "@/components/EnquiryButtons";
import PartCard from "@/components/PartCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const part = await getPart(slug);
  if (!part) return { title: "Part not found", robots: { index: false } };

  const title = part.part_number && !part.name.includes(part.part_number) ? `${part.name} (${part.part_number})` : part.name;
  const description =
    clip(part.short_description || part.description) ||
    `${part.name}${part.part_number ? `, part number ${part.part_number}` : ""} — printing press spare part from ${SITE.name}, Nairobi, Kenya. Request a quote today.`;
  const image = mediaUrl(part.images[0] ?? part.thumbnail_url);

  return {
    title,
    description,
    alternates: { canonical: `/parts/${part.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/parts/${part.slug}`,
      ...(image ? { images: [{ url: image, alt: part.name }] } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function PartPage({ params }: Props) {
  const { slug } = await params;
  const part = await getPart(slug);
  if (!part) notFound();

  const url = `${SITE_URL}/parts/${part.slug}`;
  const photos = part.images.map((p) => mediaUrl(p)).filter((p): p is string => Boolean(p));
  const main = photos[0] ?? mediaUrl(part.thumbnail_url);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: part.name,
    ...(part.part_number ? { mpn: part.part_number, sku: part.part_number } : {}),
    description: clip(part.description || part.short_description, 500) || part.name,
    ...(photos.length ? { image: photos } : {}),
    ...(part.category_name ? { category: part.category_name } : {}),
    url,
    ...(part.price_kes !== null
      ? {
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "KES",
            price: (part.price_kes / 100).toFixed(2),
            availability: AVAILABILITY_SCHEMA[part.availability],
            seller: { "@type": "Organization", name: SITE.legalName },
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "All parts", item: `${SITE_URL}/parts` },
      ...(part.category_slug && part.category_name
        ? [{ "@type": "ListItem", position: 3, name: part.category_name, item: `${SITE_URL}/categories/${part.category_slug}` }]
        : []),
      { "@type": "ListItem", position: part.category_slug ? 4 : 3, name: part.name, item: url },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
        <Link href="/parts" className="hover:text-brand">All parts</Link> <span aria-hidden>/</span>{" "}
        {part.category_slug && part.category_name && (
          <>
            <Link href={`/categories/${part.category_slug}`} className="hover:text-brand">{part.category_name}</Link>{" "}
            <span aria-hidden>/</span>{" "}
          </>
        )}
        <span>{part.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex aspect-square items-center justify-center rounded-3xl border border-line bg-soft p-6">
            {main ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={main} alt={`${part.name}${part.part_number ? ` — part number ${part.part_number}` : ""}`} className="h-full w-full object-contain" />
            ) : (
              <div className="text-center text-muted">
                <ImageOff size={48} className="mx-auto" aria-hidden />
                <p className="mt-2 text-sm">Photo coming soon. Ask us and we will send you one.</p>
              </div>
            )}
          </div>
          {photos.length > 1 && (
            <ul className="mt-3 grid grid-cols-4 gap-3">
              {photos.slice(1, 5).map((src, i) => (
                <li key={src} className="flex aspect-square items-center justify-center rounded-xl border border-line bg-soft p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${part.name} — photo ${i + 2}`} loading="lazy" className="h-full w-full object-contain" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {part.category_name && <p className="text-sm font-semibold uppercase tracking-wide text-muted">{part.category_name}</p>}
          <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight">{part.name}</h1>
          {part.part_number && <p className="mt-2 text-lg text-muted">Part number: <span className="font-semibold text-ink">{part.part_number}</span></p>}

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <p className="text-3xl font-extrabold">
              {part.price_kes !== null ? formatKes(part.price_kes) : <span className="text-2xl text-brand">Request a quote</span>}
            </p>
            <AvailabilityBadge value={part.availability} />
          </div>
          {part.price_kes !== null && part.unit && <p className="mt-1 text-sm text-muted">Price per {part.unit}.</p>}
          {part.availability === "on_request" && (
            <p className="prose-lines mt-3 text-sm text-muted">
              This part is not on the shelf right now, but we can usually source it. Ask us for the price and how long it takes.
            </p>
          )}

          <div className="mt-6">
            <EnquiryButtons partName={part.name} partNumber={part.part_number} pageUrl={url} />
          </div>

          {(part.short_description || part.description) && (
            <section className="mt-8">
              <h2 className="text-lg font-bold">About this part</h2>
              <p className="prose-lines mt-2 whitespace-pre-line text-muted">{part.description || part.short_description}</p>
            </section>
          )}
          {part.functionality && (
            <section className="mt-6">
              <h2 className="text-lg font-bold">What it does</h2>
              <p className="prose-lines mt-2 whitespace-pre-line text-muted">{part.functionality}</p>
            </section>
          )}
        </div>
      </div>

      {part.related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-2xl font-bold tracking-tight">
            Other {part.category_name ? part.category_name.toLowerCase() : "related"} parts
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {part.related.map((p) => (
              <PartCard key={p.slug} part={p} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
