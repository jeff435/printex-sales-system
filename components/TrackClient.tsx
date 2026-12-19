"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, Search } from "lucide-react";
import type { OrderReceiptData, OrderTrack } from "@/lib/inventory";
import OrderProgress, { orderMessage, orderStage, orderStageName } from "@/components/OrderProgress";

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

const inputClass = "w-full rounded-2xl bg-soft px-4 py-4 text-base text-ink outline-none ring-1 ring-line transition placeholder:text-ink/40 focus:ring-2 focus:ring-brand";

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

  const blocked = reference.trim().length < 6 || phone.replace(/\D/g, "").length < 7;
  const stage = order ? orderStage(order.status) : 0;
  const badge = stage === 4 ? "bg-emerald-100 text-emerald-800" : stage === -1 ? "bg-red-100 text-red-700" : "bg-brand/15 text-brand-dark";

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void look(reference, phone);
        }}
        className="rounded-3xl bg-soft p-5 sm:p-6"
      >
        <label htmlFor="t-ref" className="block text-sm font-bold">Order reference</label>
        <input id="t-ref" value={reference} onChange={(e) => setReference(e.target.value.toUpperCase())} maxLength={30} placeholder="WEB-250101-AB12" autoComplete="off" className={`${inputClass} mt-1.5`} />
        <label htmlFor="t-phone" className="mt-4 block text-sm font-bold">Phone number you ordered with</label>
        <input id="t-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="0712 345 678" autoComplete="tel" className={`${inputClass} mt-1.5`} />
        <p className="mt-2 text-sm text-muted">We ask for both so only you can see your order.</p>
        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden /> {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || blocked}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Search size={20} aria-hidden />} Track my order
        </button>
        {blocked && <p className="mt-2 text-center text-sm text-muted">Enter the reference and your phone number to continue.</p>}
      </form>

      <section aria-live="polite" className="rounded-3xl bg-soft p-5 sm:p-6">
        {order ? (
          <>
            <p className="text-sm text-muted">Order</p>
            <h2 className="text-2xl font-extrabold tracking-tight">#{order.reference}</h2>
            <p className="mt-2"><span className={`rounded-lg px-3 py-1.5 text-base font-bold ${badge}`}>{orderStageName(order)}</span></p>
            <div className="mt-6">
              <OrderProgress order={order} />
            </div>
            <p className="mt-6 rounded-2xl bg-white p-4 text-base font-medium">{orderMessage(order)}</p>
            <ul className="mt-5 space-y-1.5 text-sm">
              {order.items.map((i, n) => (
                <li key={`${i.name}-${n}`} className="flex justify-between gap-4">
                  <span>{i.name}{i.part_number ? ` · ${i.part_number}` : ""}</span>
                  <span className="font-bold">× {i.quantity}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-muted">Updated {new Date(order.updated_at).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}. This page refreshes by itself.</p>
            <Link href={`/order/receipt?ref=${encodeURIComponent(order.reference)}`} className="mt-4 inline-block font-bold text-brand hover:underline">Open the full order</Link>
          </>
        ) : (
          <div className="py-8 text-center">
            <p className="text-lg font-bold">Where is my order?</p>
            <p className="mx-auto mt-2 max-w-xs text-muted">Enter your reference and phone number. You will see each step: received, created, packaging, on its way, received.</p>
            <Link href="/contact" className="mt-5 inline-block font-bold text-brand hover:underline">Need help? Contact us</Link>
          </div>
        )}
      </section>
    </div>
  );
}