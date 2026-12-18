import { NextRequest, NextResponse } from "next/server";
import { answer, type LastOrder } from "@/lib/assistant";

export const maxDuration = 60;

// A light per-visitor limit so the assistant cannot be used to hammer the inventory. It is kept in
// this server instance's memory, which is enough to stop a runaway loop.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_HITS = 20;

function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 2000) hits.clear();
  return recent.length > MAX_HITS;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ reply: "You are asking very quickly. Give me a moment and try again." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("bad");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ reply: "I could not read that. Please try again." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.slice(0, 300) : "";
  let last: LastOrder | null = null;
  const l = body.last as Record<string, unknown> | undefined;
  if (l && typeof l.reference === "string" && typeof l.phone === "string") {
    last = { reference: l.reference.slice(0, 30), phone: l.phone.slice(0, 30) };
  }

  try {
    const result = await answer(message, last);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { reply: "Our parts system is waking up. Please ask me again in a few seconds.", contact: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
