import { NextRequest, NextResponse } from "next/server";
import { trackOrder } from "@/lib/inventory";

// "Where is my order?" The browser sends the reference and phone number; this asks the inventory.
export const maxDuration = 60;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const parsed: unknown = await request.json();
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as Record<string, unknown>;
  } catch {
    // fall through to the validation message below
  }
  const reference = text(body.reference, 30);
  const phone = text(body.phone, 30);
  if (reference.length < 6 || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ detail: "Enter your order reference and the phone number you ordered with." }, { status: 422 });
  }
  try {
    const order = await trackOrder(reference, phone);
    if (!order) {
      return NextResponse.json(
        { detail: "We could not find an order with that reference and phone number. Check both and try again." },
        { status: 404 },
      );
    }
    return NextResponse.json(order, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ detail: "Our order system is waking up. Please try again in a few seconds." }, { status: 503 });
  }
}
