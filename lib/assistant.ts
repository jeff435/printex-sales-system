// The parts assistant's brain. Server-side. It answers only what a customer of a parts shop needs:
//   - finding a part by name or part number
//   - what a part does
//   - whether it is in stock
//   - where an order is (reference + phone number)
// Everything comes live from the inventory. Anything else gets a short, friendly pointer to the team.

import { getPart, getParts, mediaUrl, trackOrder, type Availability, type PublicPart } from "@/lib/inventory";
import { SITE } from "@/lib/site";

export interface AssistPart {
  slug: string;
  name: string;
  part_number: string | null;
  category_name: string | null;
  thumbnail: string | null;
  availability: Availability;
}

export interface AssistReply {
  reply: string;
  parts?: AssistPart[];
  /** shows a "Message us" button */
  contact?: boolean;
}

export interface LastOrder {
  reference: string;
  phone: string;
}

const REF = /WEB-\d{6}-[A-Z0-9]{4}/i;

const STOP = new Set(
  (
    "a an the is are was were do does did you your we our i me my can could would will to for of on in at by with about " +
    "please pls have has got any some there this that it its what whats which how where when who why tell show find need want " +
    "looking look search get give help available availability stock stocked instock out sell selling supply price cost much " +
    "function functionality used use uses work works working purpose part parts spare spares item items hello hi hey thanks thank"
  ).split(" "),
);

const singular = (w: string) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

/** What a customer reads next to a part. */
export function stockText(a: Availability): string {
  if (a === "in_stock") return "in stock";
  if (a === "limited") return "in stock (limited quantity)";
  return "not in stock right now, but we can source it for you";
}

const STATUS_TEXT: Record<string, string> = {
  new: "We have received it, and someone on our team will create the order shortly.",
  created: "Your order has been created and we are confirming the parts.",
  contacted: "Your order has been created and we are confirming the parts.",
  quoted: "Your order has been created and your priced invoice is being prepared.",
  packaging: "We are packing your parts.",
  dispatched: "Your parts are on their way.",
  delivered: "Your order has been received. Thank you!",
  closed: "This order is complete.",
  cancelled: "This order was cancelled. If that is a surprise, please contact us.",
};

function toPart(p: PublicPart): AssistPart {
  return {
    slug: p.slug,
    name: p.name,
    part_number: p.part_number,
    category_name: p.category_name,
    thumbnail: mediaUrl(p.thumbnail_url),
    availability: p.availability,
  };
}

function clip(text: string, max = 420) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}

async function search(query: string): Promise<PublicPart[]> {
  const page = await getParts({ search: query, limit: 5 }, { tries: 2, timeoutMs: 20000 }).catch(() => null);
  return page?.items ?? [];
}

const NO_CLUE: AssistReply = {
  reply:
    "I can help you find a part, tell you what it does, check if it is in stock, or track an order. " +
    "Try a part name like “gripper”, a part number, or “track my order”.",
};

export async function answer(message: string, last: LastOrder | null): Promise<AssistReply> {
  const text = message.replace(/\s+/g, " ").trim().slice(0, 300);
  if (!text) return NO_CLUE;
  const lower = text.toLowerCase();

  // ── Order tracking ────────────────────────────────────────────────────────────
  const ref = text.match(REF)?.[0]?.toUpperCase() ?? null;
  const trackIntent = ref !== null || /\b(track|tracking|where is my|order status|status of|my order|delivery)\b/.test(lower);
  if (trackIntent) {
    const phone = (text.replace(REF, " ").match(/\+?\d[\d\s-]{7,}\d/) ?? [])[0] ?? null;
    const useRef = ref ?? last?.reference ?? null;
    const usePhone = phone ?? (ref === null ? last?.phone ?? null : null);
    if (!useRef) {
      return { reply: "Send me your order reference (it looks like WEB-250101-AB12) and the phone number you ordered with, and I will check it." };
    }
    if (!usePhone) {
      return { reply: `I have ${useRef}. For your privacy, please also send the phone number you placed the order with.` };
    }
    try {
      const order = await trackOrder(useRef, usePhone);
      if (!order) {
        return {
          reply: "I could not find an order with that reference and phone number. Check both and try again, or message us and we will look it up.",
          contact: true,
        };
      }
      const lines = order.items.slice(0, 6).map((i) => `${i.quantity} × ${i.name}`).join(", ");
      const when = new Date(order.created_at).toLocaleDateString("en-KE", { dateStyle: "medium" });
      return {
        reply: `Order ${order.reference}, placed ${when}: ${STATUS_TEXT[order.status] ?? "We are working on it."}${
          order.status === "dispatched" && order.delivery_method === "bike" && order.rider_name
            ? ` Your rider is ${order.rider_name}${order.rider_phone ? `, ${order.rider_phone}` : ""}.`
            : ""
        }${lines ? ` You ordered ${lines}.` : ""} See every step on the Track page.`,
        contact: order.status !== "closed" && order.status !== "delivered",
      };
    } catch {
      return { reply: "Our order system is waking up. Please ask me again in a few seconds." };
    }
  }

  // ── Parts ─────────────────────────────────────────────────────────────────────
  const wantsStock = /\b(in stock|instock|available|availability|do you have|have you got|stock|stocked|got any)\b/.test(lower);
  const wantsFunction = /\b(what does|what is|what's|function|functionality|used for|what for|purpose|how does|explain|does it do)\b/.test(lower);

  const numberToken = text
    .replace(REF, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""))
    .find((w) => w.length >= 4 && /\d/.test(w) && /^[A-Za-z0-9][A-Za-z0-9.\-/]*$/.test(w));

  const words = lower
    .replace(/[^a-z0-9.\-/\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w))
    .map(singular);

  if (!numberToken && words.length === 0) {
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(lower)) {
      return { reply: "Hello! Tell me the part you need, its number, or ask “is a gripper in stock?”. I can also track an order." };
    }
    return NO_CLUE;
  }

  const attempts = numberToken ? [numberToken] : [words.join(" "), ...[...words].sort((a, b) => b.length - a.length).slice(0, 2)];
  let found: PublicPart[] = [];
  for (const q of [...new Set(attempts)]) {
    found = await search(q);
    if (found.length) break;
  }

  if (found.length === 0) {
    return {
      reply: `I could not find “${numberToken ?? words.join(" ")}”. Try the part number, or a simpler name like “bearing”. If you have a photo of the part, send it to us and we will identify it.`,
      contact: true,
    };
  }

  const top = found[0];
  const parts = found.slice(0, 4).map(toPart);

  if (wantsFunction) {
    const detail = await getPart(top.slug).catch(() => null);
    const about = detail?.functionality || detail?.description || top.short_description;
    return {
      reply: about
        ? `${top.name}${top.part_number ? ` (${top.part_number})` : ""}: ${clip(about)} It is ${stockText(top.availability)}.`
        : `${top.name}: I do not have a written description for this part yet. Message us and we will explain what it does. It is ${stockText(top.availability)}.`,
      parts: [toPart(top)],
    };
  }

  if (wantsStock) {
    if (found.length === 1 || numberToken) {
      return { reply: `${top.name}${top.part_number ? ` (${top.part_number})` : ""} is ${stockText(top.availability)}.`, parts: [toPart(top)] };
    }
    const lines = found.slice(0, 4).map((p) => `${p.name}: ${stockText(p.availability)}`).join(". ");
    return { reply: `Here is what I found. ${lines}.`, parts };
  }

  return {
    reply: `I found ${found.length === 1 ? "one match" : `${found.length} matches`}. Add what you need to your basket, or ask me what a part does.`,
    parts,
  };
}

export const CONTACT_LINE = SITE.whatsapp ? "Message us on WhatsApp" : "Contact us";
