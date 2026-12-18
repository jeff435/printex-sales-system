import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageOff } from "lucide-react";
import { getPart, mediaUrl } from "@/lib/inventory";
import { clip, jsonLd } from "@/lib/format";
import { SITE, SITE_URL } from "@/lib/site";
import AddToOrder from "@/components/AddToOrder";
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
    `${part.name}${part.part_number ? `, part number ${part.part_number}` : ""} — printing press spare part from ${SITE.name}, Nairobi, Kenya. Add it to your order today.`;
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

  // No price on the site, so no "offers" block either: this is a product description for search engines.
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: part.name,
    ...(part.part_number ? { mpn: part.part_number, sku: part.part_number } : {}),
    description: clip(part.description || part.short_description, 500) || part.name,
    ...(photos.length ? { image: photos } : {}),
    ...(part.category_name ? { category: part.category_name } : {}),
    url,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Categories", item: `${SITE_URL}/categories` },
      ...(part.category_slug && part.category_name
        ? [{ "@type": "ListItem", position: 3, name: part.category_name, item: `${SITE_URL}/categories/${part.category_slug}` }]
        : []),
      { "@type": "ListItem", position: part.category_slug ? 4 : 3, name: part.name, item: url },
    ],
  };

  const description = part.description || part.short_description;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />

      {/* A dark spotlight stage for the photo; the details sit on light paper beside it. */}
      <div className="bg-night pb-0 pt-32 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <nav aria-label="Breadcrumb" className="text-sm text-white/55">
            <Link href="/" className="hover:text-brand">Home</Link> <span aria-hidden>/</span>{" "}
            <Link href="/categories" className="hover:text-brand">Categories</Link> <span aria-hidden>/</span>{" "}
            {part.category_slug && part.category_name && (
              <>
                <Link href={`/categories/${part.category_slug}`} className="hover:text-brand">{part.category_name}</Link>{" "}
                <span aria-hidden>/</span>{" "}
              </>
            )}
            <span className="text-white/80">{part.name}</span>
          </nav>
        </div>

        <div className="mx-auto mt-6 grid max-w-6xl gap-0 px-4 lg:grid-cols-2">
          <div className="relative flex flex-col justify-center pb-10 lg:pb-16">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/30 blur-3xl" />
            <div className="blueprint pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(circle_at_50%_50%,#000_10%,transparent_70%)]" />
            <div className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-[2rem] bg-white p-8 shadow-2xl shadow-black/50 ring-1 ring-white/20">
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
              <ul className="relative mx-auto mt-4 grid w-full max-w-md grid-cols-4 gap-3">
                {photos.slice(1, 5).map((src, i) => (
                  <li key={src} className="flex aspect-square items-center justify-center rounded-xl bg-white p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`${part.name} — photo ${i + 2}`} loading="lazy" className="h-full w-full object-contain" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col justify-center pb-12 lg:pb-16 lg:pl-10">
            {part.category_name && <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">{part.category_name}</p>}
            <h1 className="mt-2 text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl">{part.name}</h1>
            {part.part_number && (
              <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm">
                <span className="text-white/60">Part number</span> <span className="font-bold">{part.part_number}</span>
              </p>
            )}
            {part.short_description && <p className="prose-lines mt-5 text-lg text-white/75">{part.short_description}</p>}

            <div className="mt-8 rounded-3xl bg-cream p-5 text-ink">
              <AddToOrder
                variant="full"
                part={{ slug: part.slug, name: part.name, part_number: part.part_number, thumbnail: mediaUrl(part.thumbnail_url ?? part.images[0]) }}
              />
              <div className="mt-4 border-t border-ink/10 pt-4">
                <p className="mb-2.5 text-sm font-semibold text-muted">Prefer to ask first?</p>
                <EnquiryButtons partName={part.name} partNumber={part.part_number} pageUrl={url} size="small" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-t-[2.5rem] bg-cream pb-24 pt-14">
        <div className="mx-auto max-w-6xl px-4">
          {(description || part.functionality) && (
            <div className="grid gap-10 lg:grid-cols-2">
              {description && (
                <section>
                  <h2 className="text-2xl font-extrabold tracking-tight">About this part</h2>
                  <p className="prose-lines mt-3 whitespace-pre-line text-lg text-muted">{description}</p>
                </section>
              )}
              {part.functionality && (
                <section>
                  <h2 className="text-2xl font-extrabold tracking-tight">What it does</h2>
                  <p className="prose-lines mt-3 whitespace-pre-line text-lg text-muted">{part.functionality}</p>
                </section>
              )}
            </div>
          )}

          {part.related.length > 0 && (
            <section className={description || part.functionality ? "mt-16" : ""} aria-labelledby="related-heading">
              <h2 id="related-heading" className="text-3xl font-extrabold tracking-tight">
                More {part.category_name ? part.category_name.toLowerCase() : "related"} <span className="serif text-[1.1em] font-normal text-brand">parts</span>
              </h2>
              <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
                {part.related.map((p, i) => (
                  <PartCard key={p.slug} part={p} index={i} tone="light" />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
