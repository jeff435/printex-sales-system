// The connection to the Printex Inventory System. Server-side only: the browser never
// talks to the inventory, so there is nothing to expose and no cross-site setup.
//
// The inventory runs on a free host that sleeps when idle and takes up to a minute to
// wake. So every call (1) waits and retries, and (2) is cached by Next for a few
// minutes. Pages already built keep being served from that cache even while the
// inventory is asleep, which keeps the site (and its Google rankings) steady.

export type Availability = "in_stock" | "limited" | "on_request";

export interface PublicPart {
  slug: string;
  name: string;
  part_number: string | null;
  short_description: string | null;
  unit: string | null;
  price_kes: number | null; // cents; null = ask for a quote
  thumbnail_url: string | null;
  category_name: string | null;
  category_slug: string | null;
  availability: Availability;
}

export interface PublicPartDetail extends PublicPart {
  description: string | null;
  functionality: string | null;
  images: string[];
  updated_at: string | null;
  related: PublicPart[];
}

export interface PublicPage {
  items: PublicPart[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  code: string | null;
  children: Category[];
}

const API = (process.env.INVENTORY_API_URL || "https://printex-new-inventory-system.onrender.com/api/v1").replace(/\/+$/, "");

/** The inventory's own address (without /api/v1) — where its photos are served from. */
const ORIGIN = (() => {
  try {
    return new URL(API).origin;
  } catch {
    return "";
  }
})();

/**
 * The inventory's website — where the built-in catalogue photos (/parts/catalogue/…) are served from.
 * Photos uploaded through the inventory's upload button (/media/…) live on its backend instead.
 */
const WEB_ORIGIN = (process.env.INVENTORY_WEB_URL || "https://printex-new-inventory-system.vercel.app").replace(/\/+$/, "");

/** Turns a photo path from the inventory into an address a visitor's browser can open. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("//")) return "https:" + path;
  if (path.startsWith("/media/")) return ORIGIN + path; // uploaded photos: the backend
  return path.startsWith("/") ? WEB_ORIGIN + path : path; // catalogue photos: the inventory website
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * GET from the inventory. Returns null when it answers 404 (the caller shows "not found"),
 * and THROWS if the inventory cannot be reached after a few tries — so Next keeps serving
 * the last good copy of a page instead of caching an empty one.
 */
async function get<T>(
  path: string,
  revalidate: number,
  opts: { tries?: number; timeoutMs?: number } = {},
): Promise<T | null> {
  const tries = opts.tries ?? 3;
  let lastError: unknown;
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const res = await fetch(API + path, {
        headers: { Accept: "application/json" },
        next: { revalidate },
        signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
      });
      if (res.status === 404) return null;
      if (res.ok) return (await res.json()) as T;
      lastError = new Error(`Inventory answered ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < tries - 1) await sleep(2500);
  }
  throw lastError instanceof Error ? lastError : new Error("The inventory could not be reached");
}

const qs = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : "";
};

/** What the inventory sends back after an order is saved. */
export interface OrderReceiptData {
  reference: string;
  created_at: string;
  customer_name: string;
  phone: string;
  email: string | null;
  company: string | null;
  delivery: string | null;
  notes: string | null;
  items: { name: string; part_number: string | null; quantity: number }[];
  /** Added by this browser when the order is saved (so "Reorder" can refill the basket). */
  delivery_method?: "pickup" | "bike";
  lines?: { slug: string; name: string; part_number: string | null; thumbnail: string | null; quantity: number }[];
}

/**
 * Sends an order to the inventory. Never cached. If the inventory is asleep (502/503/504 or no
 * answer) it waits and tries once more; any other answer — including "please fix your phone
 * number" — is returned as it is, for the visitor to read.
 */
export async function postOrder(payload: unknown): Promise<{ status: number; data: unknown }> {
  let last: { status: number; data: unknown } = {
    status: 503,
    data: { detail: "Our server is waking up. Please press Send again in a moment." },
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(API + "/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: AbortSignal.timeout(25000),
      });
      const data: unknown = await res.json().catch(() => null);
      if (![502, 503, 504].includes(res.status)) return { status: res.status, data };
      last = { status: 503, data };
    } catch {
      // no answer in time: fall through and try once more
    }
    if (attempt === 0) await sleep(3000);
  }
  return last;
}

/** Where an order is, from the reference and the phone number it was placed with. */
export interface OrderTrack {
  reference: string;
  status: "new" | "created" | "packaging" | "dispatched" | "delivered" | "cancelled" | "contacted" | "quoted" | "closed";
  delivery_method: "pickup" | "bike";
  claimed_by: string | null;
  rider_name: string | null;
  rider_phone: string | null;
  created_at: string;
  updated_at: string;
  items: { name: string; part_number: string | null; quantity: number }[];
}

/** Returns null when no order matches the reference and phone together. Never cached. */
export async function trackOrder(reference: string, phone: string): Promise<OrderTrack | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(API + "/public/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ reference, phone }),
        cache: "no-store",
        signal: AbortSignal.timeout(25000),
      });
      if (res.status === 404 || res.status === 422) return null;
      if (res.ok) return (await res.json()) as OrderTrack;
    } catch {
      // no answer in time: try once more
    }
    if (attempt === 0) await sleep(3000);
  }
  throw new Error("The order service could not be reached");
}

/** What visitors do (never who they are): reported to the inventory for the Sales website analytics. Never throws, never waits long. */
export interface SiteEvent {
  kind: "view" | "part" | "search" | "scan" | "add";
  path?: string;
  term?: string;
  slug?: string;
  results?: number;
}
export async function recordEvent(event: SiteEvent): Promise<void> {
  try {
    await fetch(API + "/public/events", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(event),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // analytics must never affect the website
  }
}

/** An offer shown on the home page: a few parts, a headline and an optional badge such as "20% off". */
export interface PublicPromo {
  id: string;
  title: string;
  blurb: string | null;
  badge: string | null;
  ends_at: string | null;
  parts: PublicPart[];
}

/** Active offers. Never throws: the home page simply shows no offers if the inventory is asleep. */
export async function getPromos(): Promise<PublicPromo[]> {
  try {
    return (await get<PublicPromo[]>("/public/promos", 60, { tries: 2, timeoutMs: 15000 })) ?? [];
  } catch {
    return [];
  }
}

export const getParts = (
  params: { search?: string; category?: string; page?: number; limit?: number },
  opts?: { tries?: number; timeoutMs?: number },
) => get<PublicPage>("/public/parts" + qs(params), 300, opts);

export const getPart = (slug: string) => get<PublicPartDetail>("/public/parts/" + encodeURIComponent(slug), 300);

export const getSitemapParts = () => get<{ slug: string; updated_at: string | null }[]>("/public/sitemap", 3600);

export const getCategories = async (): Promise<Category[]> => (await get<Category[]>("/categories", 600)) ?? [];

/** Every category, parents and children flattened. */
export function flattenCategories(tree: Category[]): Category[] {
  return tree.flatMap((c) => [c, ...(c.children ?? [])]);
}
