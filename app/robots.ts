import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // The order pages and the API are personal or technical: nothing there belongs in search results.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/order", "/api/", "/account", "/track"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
