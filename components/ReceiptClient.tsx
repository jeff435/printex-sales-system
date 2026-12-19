"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Mail, MessageCircle, Phone, Printer } from "lucide-react";
import { SITE, phoneHref } from "@/lib/site";
import type { OrderReceiptData } from "@/lib/inventory";
import { receiptKey } from "@/components/OrderClient";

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

// The order receipt: shown right after sending, printable or savable as a PDF (use Print, then
// "Save as PDF"). It is kept in this browser; the same order is also saved at Printex.
export default function ReceiptClient() {
  const ref = (useSearchParams().get("ref") ?? "").slice(0, 40);
  const [receipt, setReceipt] = useState<OrderReceiptData | null | "loading">("loading");

  useEffect(() => {
    setReceipt(ref ? load(ref) : null);
  }, [ref]);

  if (receipt === "loading") return <p className="text-muted">Loading your receipt…</p>;

  if (!receipt) {
    return (
      <div className="rounded-3xl border border-dashed border-ink/25 bg-white p-8">
        <h2 className="text-2xl font-extrabold">We cannot show that receipt on this device</h2>
        <p className="prose-lines mt-2 text-muted">
          Receipts are kept in the browser that placed the order. {ref ? <>Your order <strong>{ref}</strong> is saved with us — </> : null}
          call or message us with your name and phone number and we will find it.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/contact" className="rounded-xl bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark">Contact us</Link>
          <Link href="/categories" className="rounded-xl border border-ink/15 px-6 py-3 font-bold transition hover:border-brand hover:text-brand">Back to the parts</Link>
        </div>
      </div>
    );
  }

  const when = new Date(receipt.created_at).toLocaleString("en-KE", { dateStyle: "long", timeStyle: "short" });
  const totalQty = receipt.items.reduce((n, i) => n + i.quantity, 0);
  const lines = receipt.items.map((i) => `• ${i.quantity} × ${i.name}${i.part_number ? ` (${i.part_number})` : ""}`).join("\n");
  const message = `Hello Printex, I have just placed order ${receipt.reference}.\n${lines}\nName: ${receipt.customer_name}, phone: ${receipt.phone}.`;

  return (
    <div>
      <div className="print:hidden">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          <CheckCircle2 size={18} aria-hidden /> Order received
        </p>
        <h1 className="mt-3 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl">
          Thank you, <span className="serif text-[1.1em] font-normal text-brand">{receipt.customer_name.split(" ")[0]}.</span>
        </h1>
        <p className="prose-lines mt-4 text-lg text-muted">
          Your order reference is <strong className="text-ink">{receipt.reference}</strong>.
          {receipt.email ? " We have also emailed you a copy." : ""} We will confirm availability and send you a priced invoice.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 font-bold text-white transition hover:bg-brand">
            <Printer size={18} aria-hidden /> Print or save as PDF
          </button>
          <Link href={`/track?ref=${encodeURIComponent(receipt.reference)}`} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-bold text-white transition hover:bg-brand-dark">
            Track this order
          </Link>
          {SITE.whatsapp && (
            <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-bold text-white transition hover:bg-brand-dark">
              <MessageCircle size={18} aria-hidden /> Also send on WhatsApp (optional)
            </a>
          )}
          {SITE.email && (
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Order ${receipt.reference}`)}&body=${encodeURIComponent(message)}`} className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-3 font-bold transition hover:border-brand hover:text-brand">
              <Mail size={18} aria-hidden /> Email us
            </a>
          )}
        </div>
      </div>

      {/* The receipt itself: looks like paper, prints cleanly. */}
      <article className="mt-10 overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5 print:mt-0 print:rounded-none print:border-0 print:shadow-none" aria-label={`Order receipt ${receipt.reference}`}>
        <div className="h-2 bg-gradient-to-r from-amber via-brand to-pink-600 print:hidden" />
        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{SITE.legalName}</p>
              <p className="mt-1 text-sm text-muted">{SITE.address.street}, {SITE.address.city}, {SITE.address.country}</p>
              {SITE.phone && <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted"><Phone size={13} aria-hidden /> <a href={phoneHref(SITE.phone)}>{SITE.phone}</a></p>}
              {SITE.email && <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted"><Mail size={13} aria-hidden /> {SITE.email}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Order receipt</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight">{receipt.reference}</p>
              <p className="mt-1 text-sm text-muted">{when}</p>
            </div>
          </div>

          <dl className="mt-8 grid gap-x-8 gap-y-3 border-y border-line py-5 text-sm sm:grid-cols-2">
            <div><dt className="font-bold text-muted">Customer</dt><dd className="font-semibold">{receipt.customer_name}</dd></div>
            <div><dt className="font-bold text-muted">Phone</dt><dd className="font-semibold">{receipt.phone}</dd></div>
            {receipt.email && <div><dt className="font-bold text-muted">Email</dt><dd className="break-all font-semibold">{receipt.email}</dd></div>}
            {receipt.company && <div><dt className="font-bold text-muted">Company</dt><dd className="font-semibold">{receipt.company}</dd></div>}
            {receipt.delivery && <div className="sm:col-span-2"><dt className="font-bold text-muted">Delivery</dt><dd className="font-semibold">{receipt.delivery}</dd></div>}
          </dl>

          <table className="mt-6 w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-xs uppercase tracking-wider">
                <th className="py-2 pr-3 font-bold">#</th>
                <th className="py-2 pr-3 font-bold">Part</th>
                <th className="py-2 pr-3 font-bold">Part no.</th>
                <th className="py-2 text-right font-bold">Qty</th>
              </tr>
            </thead>
            <tbody>
              {receipt.items.map((i, n) => (
                <tr key={`${i.name}-${n}`} className="border-b border-line align-top">
                  <td className="py-2.5 pr-3 text-muted">{n + 1}</td>
                  <td className="py-2.5 pr-3 font-semibold">{i.name}</td>
                  <td className="py-2.5 pr-3 text-muted">{i.part_number ?? "—"}</td>
                  <td className="py-2.5 text-right font-bold">{i.quantity}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-3 text-right text-sm font-bold">Total items</td>
                <td className="pt-3 text-right text-base font-extrabold">{totalQty}</td>
              </tr>
            </tfoot>
          </table>

          {receipt.notes && (
            <p className="mt-6 rounded-xl bg-soft p-4 text-sm"><span className="font-bold">Your notes: </span>{receipt.notes}</p>
          )}
          <p className="mt-8 border-t border-line pt-4 text-xs text-muted">
            This is an order request, not a tax invoice. Printex Engineers will confirm availability and send a priced proforma
            invoice for payment. Quote reference <strong>{receipt.reference}</strong> when you contact us.
          </p>
        </div>
      </article>

      <p className="mt-8 print:hidden">
        <Link href="/categories" className="font-bold text-brand hover:underline">← Keep browsing parts</Link>
      </p>
    </div>
  );
}
