"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Loader2, ShoppingBasket, UserRound } from "lucide-react";
import type { OrderReceiptData, OrderTrack } from "@/lib/inventory";
import OrderProgress, { orderMessage, orderStage, orderStageName } from "@/components/OrderProgress";
import { fetchTrack, savedOrders } from "@/components/TrackClient";

const CUSTOMER_KEY = "printex-customer-v1";

interface Row {
  receipt: OrderReceiptData;
  live: OrderTrack | null;
  failed: boolean;
}

// Profile: who this device is, and the orders placed from it, each with where it is now.
// There is no password: the list lives in this browser, and each order is checked with its phone number.
export default function AccountClient() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [customer, setCustomer] = useState<{ customer_name?: string; phone?: string; email?: string } | null>(null);
  const [confirmForget, setConfirmForget] = useState(false);

  useEffect(() => {
    try {
      setCustomer(JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? "null"));
    } catch {
      setCustomer(null);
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

  const forget = () => {
    try {
      window.localStorage.removeItem(CUSTOMER_KEY);
    } catch {
      // nothing to remove
    }
    setCustomer(null);
    setConfirmForget(false);
  };

  if (rows === null) return <p className="text-muted">Loading…</p>;

  return (
    <div className="space-y-8">
      {/* Who this is */}
      <section className="flex items-center gap-4 rounded-3xl bg-soft p-5">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-white">
          <UserRound size={30} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-extrabold">{customer?.customer_name || "Welcome"}</p>
          <p className="truncate text-muted">{customer?.phone || "Your details are saved here after your first order."}</p>
        </div>
        {customer?.customer_name && !confirmForget && (
          <button type="button" onClick={() => setConfirmForget(true)} className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-line transition hover:text-brand">
            Forget me
          </button>
        )}
      </section>
      {confirmForget && (
        <div role="alert" className="-mt-4 rounded-2xl bg-red-50 p-4">
          <p className="font-semibold text-red-800">Remove your name, phone and email from this device? Your orders stay saved with Printex and stay listed below.</p>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={forget} className="rounded-full bg-red-600 px-5 py-2.5 font-bold text-white transition hover:bg-red-700">Yes, remove them</button>
            <button type="button" onClick={() => setConfirmForget(false)} className="rounded-full bg-white px-5 py-2.5 font-bold ring-1 ring-line">Keep them</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/track" className="rounded-full bg-soft px-6 py-3 text-base font-bold transition hover:bg-line">Track with a reference</Link>
        <Link href="/promos" className="rounded-full bg-soft px-6 py-3 text-base font-bold transition hover:bg-line">See promos</Link>
        <Link href="/contact" className="rounded-full bg-soft px-6 py-3 text-base font-bold transition hover:bg-line">Help</Link>
      </div>

      {/* Orders */}
      <section aria-labelledby="my-orders">
        <h2 id="my-orders" className="text-2xl font-extrabold tracking-tight">My orders</h2>
        {rows.length === 0 ? (
          <div className="mt-4 rounded-3xl bg-soft p-8 text-center sm:p-12">
            <ShoppingBasket className="mx-auto text-ink/35" size={40} aria-hidden />
            <h3 className="mt-4 text-xl font-extrabold">No orders on this device yet</h3>
            <p className="mx-auto mt-2 max-w-md text-muted">Fill your basket and send it. Your order and its progress appear here.</p>
            <Link href="/parts" className="mt-6 inline-flex rounded-full bg-brand px-8 py-4 text-lg font-bold text-white transition hover:bg-brand-dark">Browse parts</Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {rows.map(({ receipt, live, failed }) => {
              const stage = live ? orderStage(live.status) : 0;
              const badge = stage === 4 ? "bg-emerald-100 text-emerald-800" : stage === -1 ? "bg-red-100 text-red-700" : "bg-brand/15 text-brand-dark";
              const bike = (live?.delivery_method ?? receipt.delivery_method) === "bike";
              return (
                <li key={receipt.reference} className="rounded-3xl bg-soft p-5">
                  <Link href={`/order/receipt?ref=${encodeURIComponent(receipt.reference)}`} className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-lg font-extrabold">Order #{receipt.reference}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2">
                        {live && <span className={`rounded-lg px-2.5 py-1 text-sm font-bold ${badge}`}>{orderStageName({ status: live.status, delivery_method: bike ? "bike" : "pickup" })}</span>}
                        <span className="text-sm text-muted">
                          {new Date(receipt.created_at).toLocaleDateString("en-KE", { dateStyle: "medium" })} · {receipt.items.reduce((n, i) => n + i.quantity, 0)} items
                        </span>
                      </span>
                    </span>
                    <ChevronRight size={22} className="mt-1 shrink-0 text-ink/40" aria-hidden />
                  </Link>
                  <div className="mt-4">
                    {live ? (
                      <>
                        <OrderProgress order={live} />
                        <p className="mt-3 text-base">{orderMessage(live)}</p>
                      </>
                    ) : failed ? (
                      <p className="text-sm text-muted">We could not check the progress just now. Open the order to try again.</p>
                    ) : (
                      <p className="flex items-center gap-2 text-sm text-muted"><Loader2 size={16} className="animate-spin" aria-hidden /> Checking progress…</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
