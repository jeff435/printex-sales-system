"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, Mail, MessageCircle, Phone, Printer, RotateCcw } from "lucide-react";
import { SITE, phoneHref } from "@/lib/site";
import type { OrderReceiptData, OrderTrack } from "@/lib/inventory";
import { receiptKey } from "@/components/OrderClient";
import OrderProgress, { orderMessage, orderStage, orderStageName } from "@/components/OrderProgress";
import { fetchTrack } from "@/components/TrackClient";
import { useCart } from "@/lib/cart";

function load(ref: string): OrderReceiptData | null {
  try {
    const raw = window.localStorage.getItem(receiptKey(ref));
    if (!raw) return null;
    const data = JSON.parse(raw) as OrderReceiptData;
    return data && data.reference === ref && Array.isArray(data.items) ? data : null;
  } catch {
    return null;
  }
}

// One order, laid out like a phone order screen: reference, a status badge, live progress, the parts,
// the delivery details, then Reorder / Go to shop. Printable (use Print, then "Save as PDF").
export default function ReceiptClient() {
  const router = useRouter();
  const { add } = useCart();
  const ref = (useSearchParams().get("ref") ?? "").slice(0, 40);
  const [receipt, setReceipt] = useState<OrderReceiptData | null | "loading">("loading");
  const [live, setLive] = useState<OrderTrack | null>(null);
  const [reordered, setReordered] = useState("");

  useEffect(() => {
    setReceipt(ref ? load(ref) : null);
  }, [ref]);

  const refresh = useCallback(async (r: OrderReceiptData) => {
    const result = await fetchTrack(r.reference, r.phone);
    if (result.order) setLive(result.order);
  }, []);

  // The status comes from Printex and refreshes while the order is still moving.
  useEffect(() => {
    if (!receipt || receipt === "loading") return;
    void refresh(receipt);
    const id = window.setInterval(() => void refresh(receipt), 30_000);
    return () => window.clearInterval(id);
  }, [receipt, refresh]);

  if (receipt === "loading") return <p className="text-muted">Loading your order…</p>;

  if (!receipt) {
    return (
      <div className="rounded-3xl bg-soft p-8">
        <h2 className="text-2xl font-extrabold">We cannot show that order on this device</h2>
        <p className="prose-lines mt-2 text-muted">
          Orders are kept in the browser that placed them. {ref ? <>Your order <strong>{ref}</strong> is saved with us — </> : null}
          enter its reference and your phone number on the Track page, or call us.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={ref ? `/track?ref=${encodeURIComponent(ref)}` : "/track"} className="rounded-full bg-brand px-7 py-3.5 font-bold text-white transition hover:bg-brand-dark">Track an order</Link>
          <Link href="/contact" className="rounded-full bg-white px-7 py-3.5 font-bold ring-1 ring-line transition hover:text-brand">Contact us</Link>
        </div>
      </div>
    );
  }

  const bike = (live?.delivery_method ?? receipt.delivery_method) === "bike";
  const state = { status: live?.status ?? "new", delivery_method: bike ? ("bike" as const) : ("pickup" as const) };
  const stage = orderStage(state.status);
  const badge = stage === 4 ? "bg-emerald-100 text-emerald-800" : stage === -1 ? "bg-red-100 text-red-700" : "bg-brand/15 text-brand-dark";
  const when = new Date(receipt.created_at).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
  const totalQty = receipt.items.reduce((n, i) => n + i.quantity, 0);
  const lines = receipt.items.map((i) => `• ${i.quantity} × ${i.name}${i.part_number ? ` (${i.part_number})` : ""}`).join("\n");
  const message = `Hello Printex, about my order ${receipt.reference}.\n${lines}\nName: ${receipt.customer_name}, phone: ${receipt.phone}.`;

  const reorder = () => {
    const src = receipt.lines;
    if (!src || src.length === 0) {
      setReordered("We could not refill your basket from this order. Search for the parts again, or contact us.");
      return;
    }
    let full = false;
    for (const l of src) if (add({ slug: l.slug, name: l.name, part_number: l.part_number, thumbnail: l.thumbnail }, l.quantity) === "full") full = true;
    if (full) setReordered("Your basket is full, so some parts were not added.");
    router.push("/order");
  };

  return (
    <div className="mx-auto max-w-xl">
      {/* Top row */}
      <div className="flex items-center justify-between print:hidden">
        <Link href="/account" aria-label="Back to my orders" className="flex h-12 w-12 items-center justify-center rounded-full bg-soft transition hover:bg-line">
          <ChevronLeft size={24} aria-hidden />
        </Link>
        <Link href="/contact" className="rounded-full bg-soft px-6 py-3 text-base font-bold transition hover:bg-line">Help</Link>
      </div>

      {/* Print letterhead (hidden on screen) */}
      <div className="mb-6 hidden print:block">
        <p className="text-2xl font-extrabold">{SITE.legalName}</p>
        <p className="text-sm">{SITE.address.street}, {SITE.address.city}, {SITE.address.country}</p>
        {SITE.phone && <p className="text-sm">{SITE.phone}</p>}
      </div>

      <h1 className="mt-6 text-3xl font-extrabold tracking-tight print:mt-0">{SITE.name}</h1>
      <p className="mt-1 text-lg text-muted">Order #{receipt.reference}</p>
      <p className="mt-2 flex flex-wrap items-center gap-2.5">
        <span className={`rounded-lg px-3 py-1.5 text-base font-bold ${badge}`}>{orderStageName(state)}</span>
        <span className="text-base">{when}</span>
      </p>

      {/* Where it is now */}
      <section aria-live="polite" className="mt-6 rounded-3xl bg-soft p-5">
        <OrderProgress order={state} />
        <p className="mt-4 text-base font-medium">{live ? orderMessage(live) : "Checking where your order is…"}</p>
        {live && stage === 3 && bike && live.rider_phone && (
          <a href={phoneHref(live.rider_phone)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 font-bold text-white transition hover:bg-brand-dark print:hidden">
            <Phone size={18} aria-hidden /> Call {live.rider_name ?? "the rider"}
          </a>
        )}
      </section>

      {/* The parts */}
      <h2 className="mt-8 text-2xl font-extrabold tracking-tight">Your order</h2>
      <p className="text-muted">{receipt.items.length} {receipt.items.length === 1 ? "part" : "parts"} · {totalQty} in total</p>
      <ul className="mt-4 divide-y divide-line">
        {receipt.items.map((i, n) => (
          <li key={`${i.name}-${n}`} className="flex gap-4 py-3">
            <span className="w-8 shrink-0 text-lg font-semibold">{i.quantity}x</span>
            <span className="min-w-0">
              <span className="block break-words text-lg font-semibold leading-snug">{i.name}</span>
              {i.part_number && <span className="block text-muted">Part no. {i.part_number}</span>}
            </span>
          </li>
        ))}
      </ul>

      {/* Delivery details */}
      <h2 className="mt-8 text-2xl font-extrabold tracking-tight">{bike ? "Delivery details" : "Collection details"}</h2>
      <dl className="mt-3 space-y-3 text-base">
        <div><dt className="text-muted">How</dt><dd className="font-semibold">{bike ? "Sent by bike" : "You collect it from us"}</dd></div>
        {bike && receipt.delivery && <div><dt className="text-muted">Address</dt><dd className="font-semibold">{receipt.delivery}</dd></div>}
        {live?.rider_name && <div><dt className="text-muted">Rider</dt><dd className="font-semibold">{live.rider_name}{live.rider_phone ? ` · ${live.rider_phone}` : ""}</dd></div>}
        <div><dt className="text-muted">Name</dt><dd className="font-semibold">{receipt.customer_name}</dd></div>
        <div><dt className="text-muted">Phone</dt><dd className="font-semibold">{receipt.phone}</dd></div>
        {receipt.email && <div><dt className="text-muted">Email</dt><dd className="break-all font-semibold">{receipt.email}</dd></div>}
        {receipt.company && <div><dt className="text-muted">Company</dt><dd className="font-semibold">{receipt.company}</dd></div>}
        {receipt.notes && <div><dt className="text-muted">Your notes</dt><dd className="font-semibold">{receipt.notes}</dd></div>}
      </dl>
      <p className="mt-6 text-sm text-muted">This is an order request, not a tax invoice. We confirm availability and send a priced invoice. Quote <strong>{receipt.reference}</strong> when you contact us.</p>

      {/* Actions: the main one is always first and full width */}
      <div className="mt-8 space-y-3 print:hidden">
        {reordered && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-700">{reordered}</p>}
        <button type="button" onClick={reorder} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-5 text-lg font-bold text-white transition hover:bg-brand-dark">
          <RotateCcw size={20} aria-hidden /> Reorder
        </button>
        <Link href="/" className="flex w-full items-center justify-center rounded-full bg-soft px-6 py-5 text-lg font-bold transition hover:bg-line">Go to shop</Link>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 pt-2 text-base font-bold">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 text-brand hover:underline">
            <Printer size={18} aria-hidden /> Print or save as PDF
          </button>
          {SITE.whatsapp && (
            <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-brand hover:underline">
              <MessageCircle size={18} aria-hidden /> Message us (optional)
            </a>
          )}
          {SITE.email && (
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Order ${receipt.reference}`)}&body=${encodeURIComponent(message)}`} className="inline-flex items-center gap-2 text-brand hover:underline">
              <Mail size={18} aria-hidden /> Email us
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
