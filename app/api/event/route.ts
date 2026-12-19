import { NextRequest, NextResponse } from "next/server";
import { recordEvent, type SiteEvent } from "@/lib/inventory";

// The browser reports page views, part views, scans and basket adds here; this passes a cleaned copy
// to the inventory. Nothing about the visitor is sent: no name, phone, address or IP.
const KINDS = ["view", "part", "search", "scan", "add"] as const;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const raw = await request.text();
    if (raw.length < 1000) body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const kind = KINDS.find((k) => k === body.kind);
  if (!kind) return NextResponse.json({ ok: false }, { status: 400 });
  const event: SiteEvent = { kind };
  const path = text(body.path, 200);
  const slug = text(body.slug, 200);
  const term = text(body.term, 100);
  if (path.startsWith("/")) event.path = path.split("?")[0];
  if (/^[a-z0-9][a-z0-9-]*$/i.test(slug)) event.slug = slug.toLowerCase();
  if (term) event.term = term;
  await recordEvent(event);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
