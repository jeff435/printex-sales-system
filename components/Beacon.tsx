"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Tell the shop what visitors do (never who they are). Fire and forget: it can never break the page. */
export function sendEvent(event: { kind: "view" | "part" | "search" | "scan" | "add"; path?: string; slug?: string; term?: string }) {
  try {
    const body = JSON.stringify(event);
    if (navigator.sendBeacon?.("/api/event", new Blob([body], { type: "application/json" }))) return;
    void fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
  } catch {
    // ignored on purpose
  }
}

// Counts a page view each time the visitor opens a page, and a part view when it is a part page.
export default function Beacon() {
  const pathname = usePathname();
  useEffect(() => {
    sendEvent({ kind: "view", path: pathname });
    const part = pathname.match(/^\/parts\/([a-z0-9][a-z0-9-]*)$/i);
    if (part) sendEvent({ kind: "part", slug: part[1] });
  }, [pathname]);
  return null;
}
