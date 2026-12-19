import type { MetadataRoute } from "next";
import { flattenCategories, getCategories, getSitemapParts } from "@/lib/inventory";
import { SITE_URL } from "@/lib/site";
import { MACHINES } from "@/lib/machines";

// Rebuilt at most once an hour. If the inventory cannot be reached the sitemap still lists
// the fixed pages rather than failing, so Google never sees an error here.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/categories`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/parts`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/promos`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/machines`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...MACHINES.map((m) => ({
      url: `${SITE_URL}/machines/${m.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];

  const [categories, parts] = await Promise.all([
    getCategories().catch(() => []),
    getSitemapParts().catch(() => null),
  ]);

  const categoryEntries: MetadataRoute.Sitemap = flattenCategories(categories).map((c) => ({
    url: `${SITE_URL}/categories/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const partEntries: MetadataRoute.Sitemap = (parts ?? []).map((p) => ({
    url: `${SITE_URL}/parts/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...fixed, ...categoryEntries, ...partEntries];
}
