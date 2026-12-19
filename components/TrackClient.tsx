"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, Search } from "lucide-react";
import type { OrderReceiptData, OrderTrack } from "@/lib/inventory";
import OrderProgress, { orderMessage, orderStage } from "@/components/OrderProgress";

export async function fetchTrack(reference: string, phone: string): Promise<{ order?: OrderTrack; error?: string }> {
  try {
    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, phone }),
      cache: "no-store",
    });
    const data: unknown = await res.json().catch(() => null);
    if (res.ok && data && typeof data === "object") return { order: data as OrderTrack };
    const detail = data && typeof data === "object" && "detail" in data ? String((data as { detail: unknown }).detail) : "";
    return { error: detail || "We could not check that order just now. Try again in a moment." };
  } catch {
    return { error: "We could not reach the site. Check your internet connection and try again." };
  }
}

/** The orders this browser has placed, newest first. */
export function savedOrders(): OrderReceiptData[] {
  const out: OrderReceiptData[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("printex-order-")) continue;
      const data = JSON.parse(window.localStorage.getItem(key) ?? "null") as OrderReceiptData | null;
      if (data?.reference && data.phone) out.push(data);
    }
  } catch {
    // storage blocked: nothing to list
  }
  return out.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

const inputClass = "w-full rounded-xl bg-white/10 px-4 py-3.5 text-base text-white placeholder:text-white/40";

// Track an order: type the reference and phone, or open it from your saved orders. It refreshes itself.
export default function TrackClient() {
  const params = useSearchParams();
  const [reference, setReference] = useState((params.get("ref") ?? "").slice(0, 30));
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<OrderTrack | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const look = useCallback(async (ref: string, ph: string, quiet = false) => {
    if (!quiet) setBusy(true);
    const result = await fetchTrack(ref, ph);
    if (result.order) {
      setOrder(result.order);
      setError("");
    } else if (!quiet) {
      setOrder(null);
      setError(result.error ?? "");
    }
    if (!quiet) setBusy(false);
  }, []);

  // If this browser placed that order, fill the phone number and show it straight away.
  useEffect(() => {
    const ref = (params.get("ref") ?? "").toUpperCase();
    const mine = savedOrders().find((o) => o.reference === ref) ?? (ref ? undefined : savedOrders()[0]);
    if (mine) {
      setReference(mine.reference);
      setPhone(mine.phone);
      void look(mine.reference, mine.phone);
    }
  }, [params, look]);

  // Keep the status fresh while the page is open.
  useEffect(() => {
    if (!order || orderStage(order.status) >= 4 || orderStage(order.status) === -1) return;
    const id = window.setInterval(() => void look(order.reference, phone, true), 30_000);
    return () => window.clearInterval(id);
  }, [order, phone, look]);

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void look(reference, phone);
        }}
        className="rounded-3xl bg-white/[0.06] p-6 sm:p-8"
      >
        <label htmlFor="t-ref" className="block text-sm font-bold">Order reference</label>
        <input id="t-ref" value={reference} onChange={(e) => setReference(e.target.value.toUpperCase())} maxLength={30} placeholder="WEB-250101-AB12" autoComplete="off" className={`${inputClass} mt-1.5`} />
        <label htmlFor="t-phone" className="mt-5 block text-sm font-bold">Phone number you ordered with</label>
        <input id="t-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="0712 345 678" autoComplete="tel" className={`${inputClass} mt-1.5`} />
        <p className="mt-2 text-sm text-white/55">We ask for both so only you can see your order.</p>
        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-500/15 p-3 text-sm font-medium text-red-200">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden /> {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || reference.trim().length < 6 || phone.replace(/\D/g, "").length < 7}
          title={reference.trim().length < 6 || phone.replace(/\D/g, "").length < 7 ? "Enter the reference and your phone number first" : undefined}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-lg font-bold transition hover:bg-brand-dark disabled:opacity-50"
        >
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Search size={20} aria-hidden />} Track my order
        </button>
      </form>

      <section aria-live="polite" className="rounded-3xl bg-white/[0.06] p-6 sm:p-8">
        {order ? (
          <>
            <p className="text-sm text-white/55">Order</p>
            <h2 className="text-2xl font-extrabold tracking-tight">{order.reference}</h2>
            <div className="mt-6">
              <OrderProgress order={order} tone="dark" />
            </div>
            <p className="mt-6 rounded-2xl bg-white/[0.07] p-4 text-lg">{orderMessage(order)}</p>
            <ul className="mt-5 space-y-1.5 text-sm text-white/70">
              {order.items.map((i, n) => (
                <li key={`${i.name}-${n}`} className="flex justify-between gap-4">
                  <span>{i.name}{i.part_number ? ` · ${i.part_number}` : ""}</span>
                  <span className="font-bold text-white">× {i.quantity}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-white/45">Updated {new Date(order.updated_at).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}. This page refreshes by itself.</p>
          </>
        ) : (
          <div className="py-8 text-center text-white/60">
            <p className="text-lg font-bold text-white">Where is my order?</p>
            <p className="mx-auto mt-2 max-w-xs">Enter your reference and phone number. You will see each step: received, created, packaging, on its way, received.</p>
            <Link href="/contact" className="mt-5 inline-block font-bold text-brand hover:underline">Need help? Contact us</Link>
          </div>
        )}
      </section>
    </div>
  );
}
