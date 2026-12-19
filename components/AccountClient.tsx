"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, ShoppingBasket } from "lucide-react";
import type { OrderReceiptData, OrderTrack } from "@/lib/inventory";
import OrderProgress, { orderMessage } from "@/components/OrderProgress";
import { fetchTrack, savedOrders } from "@/components/TrackClient";

const CUSTOMER_KEY = "printex-customer-v1";

interface Row {
  receipt: OrderReceiptData;
  live: OrderTrack | null;
  failed: boolean;
}

// "My orders": the orders placed from this phone or computer, each with where it is now.
// There is no password: the list lives in this browser, and each order is checked with its phone number.
export default function AccountClient() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? "null") as { customer_name?: string } | null;
      if (saved?.customer_name) setName(saved.customer_name.split(" ")[0]);
    } catch {
      // nothing saved
    }
    const mine = savedOrders().slice(0, 12);
    setRows(mine.map((receipt) => ({ receipt, live: null, failed: false })));
    mine.forEach(async (receipt) => {
      const result = await fetchTrack(receipt.reference, receipt.phone);
      setRows((all) =>
        (all ?? []).map((r) => (r.receipt.reference === receipt.reference ? { ...r, live: result.order ?? null, failed: !result.order } : r)),
      );
    });
  }, []);

  if (rows === null) return <p className="text-white/60">Loading…</p>;

  if (rows.length === 0) {
    return (
      <div className="rounded-3xl bg-white/[0.06] p-8 text-center sm:p-12">
        <ShoppingBasket className="mx-auto text-white/40" size={36} aria-hidden />
        <h2 className="mt-4 text-2xl font-extrabold">No orders on this device yet</h2>
        <p className="mx-auto mt-2 max-w-md text-white/65">Fill your basket and send it. Your order, its receipt and its progress will appear here.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/parts" className="inline-flex items-center gap-2 rounded-xl bg-brand px-7 py-4 text-lg font-bold transition hover:bg-brand-dark">Browse parts <ArrowRight size={18} aria-hidden /></Link>
          <Link href="/track" className="inline-flex rounded-xl bg-white/10 px-7 py-4 text-lg font-bold transition hover:bg-white/20">Track with a reference</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {name && <p className="mb-6 text-xl text-white/80">Welcome back, {name}.</p>}
      <ul className="space-y-4">
        {rows.map(({ receipt, live, failed }) => (
          <li key={receipt.reference} className="rounded-3xl bg-white/[0.06] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold">{receipt.reference}</p>
                <p className="text-sm text-white/55">
                  {new Date(receipt.created_at).toLocaleDateString("en-KE", { dateStyle: "long" })} · {receipt.items.reduce((n, i) => n + i.quantity, 0)} items
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/order/receipt?ref=${encodeURIComponent(receipt.reference)}`} className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold transition hover:bg-white/20">Receipt</Link>
                <Link href={`/track?ref=${encodeURIComponent(receipt.reference)}`} className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold transition hover:bg-brand-dark">Track</Link>
              </div>
            </div>
            <div className="mt-5">
              {live ? (
                <>
                  <OrderProgress order={live} tone="dark" />
                  <p className="mt-4 text-white/80">{orderMessage(live)}</p>
                </>
              ) : failed ? (
                <p className="text-sm text-white/55">We could not check the progress just now. Press Track to try again.</p>
              ) : (
                <p className="flex items-center gap-2 text-sm text-white/55"><Loader2 size={16} className="animate-spin" aria-hidden /> Checking progress…</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
