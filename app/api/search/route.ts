import { NextRequest, NextResponse } from "next/server";
import { getParts, mediaUrl } from "@/lib/inventory";

// The instant-search box asks this for a few matches as the visitor types. It passes the question
// on to the inventory and returns only the public part cards; the browser never talks to the
// inventory itself. One quick try only (no long waiting): if the inventory is asleep the box simply
// shows no suggestions and the normal search button still works.
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ items: [] });
  try {
    const result = await getParts({ search: q, limit: 6 }, { tries: 1, timeoutMs: 8000 });
    // Photo addresses are made absolute here, so the browser gets finished data.
    const items = (result?.items ?? []).map((p) => ({ ...p, thumbnail_url: mediaUrl(p.thumbnail_url) }));
    return NextResponse.json(
      { items, total: result?.total ?? 0 },
      { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } },
    );
  } catch {
    return NextResponse.json({ items: [], total: 0 }, { status: 503 });
  }
}
