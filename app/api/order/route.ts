import { NextRequest, NextResponse } from "next/server";
import { postOrder } from "@/lib/inventory";

// The order form posts here; this passes it on to the inventory. The browser never talks to the
// inventory itself, only known fields are forwarded, and the inventory re-checks everything
// (it looks every part up again and ignores anything it does not sell).
export const maxDuration = 60;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > 20000) {
    return NextResponse.json({ detail: "That order is too large to send in one go. Remove a few lines and try again." }, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ detail: "We could not read that order. Please refresh the page and try again." }, { status: 400 });
  }

  const lines = Array.isArray(body.items) ? body.items.slice(0, 40) : [];
  const items = lines.flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const l = line as Record<string, unknown>;
    const slug = text(l.slug, 200);
    const quantity = Math.floor(Number(l.quantity));
    return slug && Number.isFinite(quantity) && quantity >= 1 ? [{ slug, quantity: Math.min(quantity, 9999) }] : [];
  });
  if (items.length === 0) {
    return NextResponse.json({ detail: "Your basket is empty. Add at least one part first." }, { status: 422 });
  }

  const payload = {
    customer_name: text(body.customer_name, 120),
    phone: text(body.phone, 30),
    email: text(body.email, 200) || null,
    company: text(body.company, 160) || null,
    delivery: text(body.delivery, 300) || null,
    delivery_method: body.delivery_method === "bike" ? "bike" : "pickup",
    notes: text(body.notes, 1000) || null,
    website: text(body.website, 200) || null, // the hidden bot trap
    items,
  };

  const { status, data } = await postOrder(payload);
  return NextResponse.json(data ?? { detail: "Something went wrong on our side. Please try again." }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
