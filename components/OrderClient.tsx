"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Check, ImageOff, Loader2, Minus, Plus, Send, Trash2 } from "lucide-react";
import { MAX_QTY, useCart } from "@/lib/cart";
import type { OrderReceiptData } from "@/lib/inventory";
import { savedMode } from "@/components/ModeToggle";

const CUSTOMER_KEY = "printex-customer-v1";
export const receiptKey = (ref: string) => `printex-order-${ref}`;

interface Form {
  customer_name: string;
  phone: string;
  email: string;
  company: string;
  delivery: string;
  delivery_method: "pickup" | "bike";
  notes: string;
  website: string; // hidden bot trap: people never see or fill this
}
type Errors = Partial<Record<"customer_name" | "phone" | "email" | "delivery", string>>;

const EMPTY: Form = { customer_name: "", phone: "", email: "", company: "", delivery: "", delivery_method: "pickup", notes: "", website: "" };

function check(f: Form): Errors {
  const e: Errors = {};
  if (f.customer_name.trim().length < 2) e.customer_name = "Enter your name so we know who to ask for.";
  if (!/^[0-9+\-()\s]{7,30}$/.test(f.phone.trim())) e.phone = "Enter a phone number we can call, for example 0712 345 678.";
  if (f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.email.trim())) e.email = "That email does not look right. Check it, or leave it blank.";
  if (f.delivery_method === "bike" && f.delivery.trim().length < 3) e.delivery = "Tell us where to bring it, for example your town and street.";
  return e;
}

function messageFrom(data: unknown, status: number): string {
  if (data && typeof data === "object" && "detail" in data && typeof (data as { detail: unknown }).detail === "string") {
    return (data as { detail: string }).detail;
  }
  if (status === 429) return "You have sent several orders recently. Please call us if you need to add more.";
  if (status >= 500) return "Our server is waking up after a rest. Wait a few seconds and press Send again — your basket is safe.";
  return "We could not send your order. Check your details and try again.";
}

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-600">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden /> {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="mt-1.5 text-sm text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export default function OrderClient() {
  const router = useRouter();
  const { items, ready, setQuantity, remove, clear } = useCart();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  // Remember who this visitor is, so a repeat order is two taps. The delivery choice made on the home page carries over.
  useEffect(() => {
    setForm((f) => ({ ...f, delivery_method: savedMode() }));
    try {
      const saved = JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? "null") as Partial<Form> | null;
      if (saved && typeof saved === "object") {
        setForm((f) => ({
          ...f,
          customer_name: typeof saved.customer_name === "string" ? saved.customer_name : "",
          phone: typeof saved.phone === "string" ? saved.phone : "",
          email: typeof saved.email === "string" ? saved.email : "",
          company: typeof saved.company === "string" ? saved.company : "",
        }));
      }
    } catch {
      // nothing saved, or unreadable: start empty
    }
  }, []);

  const set = (key: keyof Form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (key === "customer_name" || key === "phone" || key === "email" || key === "delivery") {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending || items.length === 0) return;
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFailure("");
      document.getElementById(found.customer_name ? "f-name" : found.phone ? "f-phone" : found.email ? "f-email" : "f-delivery")?.focus();
      return;
    }
    setSending(true);
    setFailure("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: items.map((i) => ({ slug: i.slug, quantity: i.quantity })) }),
      });
      const data: unknown = await res.json().catch(() => null);
      if (res.ok && data && typeof data === "object" && typeof (data as { reference?: unknown }).reference === "string") {
        const receipt: OrderReceiptData = {
          ...(data as OrderReceiptData),
          delivery_method: form.delivery_method,
          lines: items.map((i) => ({ slug: i.slug, name: i.name, part_number: i.part_number, thumbnail: i.thumbnail, quantity: i.quantity })),
        };
        try {
          window.localStorage.setItem(receiptKey(receipt.reference), JSON.stringify(receipt));
          window.localStorage.setItem(
            CUSTOMER_KEY,
            JSON.stringify({ customer_name: form.customer_name, phone: form.phone, email: form.email, company: form.company }),
          );
        } catch {
          // storage blocked: the receipt page then explains how to find the order
        }
        clear();
        router.push(`/order/receipt?ref=${encodeURIComponent(receipt.reference)}`);
        return;
      }
      setFailure(messageFrom(data, res.status));
    } catch {
      setFailure("We could not reach the site. Check your internet connection and press Send again — your basket is safe.");
    } finally {
      setSending(false);
    }
  };

  // ── Empty list ────────────────────────────────────────────────────────────
  if (ready && items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-ink/25 bg-white p-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <ImageOff size={30} aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold">Your basket is empty</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">
          Find a part and press <strong>Add to basket</strong>. It lands here, where you can change quantities and send it to us.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/categories" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark">
            Browse categories <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href="/parts" className="rounded-xl border border-ink/15 px-6 py-3 font-bold transition hover:border-brand hover:text-brand">
            Search by part number
          </Link>
        </div>
      </div>
    );
  }

  const lineCount = items.length;
  const totalQty = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Step 1: the list ─────────────────────────────────────────────── */}
      <section aria-labelledby="step1">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Step 1 of 2</p>
        <h2 id="step1" className="mt-1 text-2xl font-extrabold tracking-tight">Check your basket</h2>

        {!ready ? (
          <p className="mt-6 flex items-center gap-2 text-muted"><Loader2 className="animate-spin" size={18} aria-hidden /> Loading your basket…</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {items.map((i) => (
              <li key={i.slug} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-soft">
                  {i.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.thumbnail} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <ImageOff size={20} className="text-muted/60" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={`/parts/${i.slug}`} className="block font-bold leading-snug hover:text-brand">{i.name}</Link>
                  {i.part_number && <span className="block text-sm text-muted">Part no. {i.part_number}</span>}
                </span>
                <span className="inline-flex shrink-0 items-center rounded-xl border border-line">
                  <button type="button" onClick={() => setQuantity(i.slug, i.quantity - 1)} disabled={i.quantity <= 1} aria-label={`One fewer ${i.name}`} className="px-2.5 py-2.5 transition hover:text-brand disabled:opacity-30">
                    <Minus size={15} aria-hidden />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_QTY}
                    value={i.quantity}
                    onChange={(e) => setQuantity(i.slug, Number(e.target.value))}
                    aria-label={`Quantity of ${i.name}`}
                    className="w-12 bg-transparent text-center text-sm font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button type="button" onClick={() => setQuantity(i.slug, i.quantity + 1)} aria-label={`One more ${i.name}`} className="px-2.5 py-2.5 transition hover:text-brand">
                    <Plus size={15} aria-hidden />
                  </button>
                </span>
                <button type="button" onClick={() => remove(i.slug)} aria-label={`Remove ${i.name}`} className="shrink-0 rounded-lg p-2.5 text-muted transition hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={18} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link href="/categories" className="font-bold text-brand hover:underline">+ Add more parts</Link>
          {confirmClear ? (
            <span className="inline-flex items-center gap-2">
              Remove all {lineCount} parts?
              <button type="button" onClick={() => { clear(); setConfirmClear(false); }} className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white">Yes, clear it</button>
              <button type="button" onClick={() => setConfirmClear(false)} className="rounded-lg border border-line px-3 py-1.5 font-bold">Keep it</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="font-semibold text-muted transition hover:text-red-600">Clear the list</button>
          )}
        </div>
      </section>

      {/* ── Step 2: your details ─────────────────────────────────────────── */}
      <section aria-labelledby="step2" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl bg-night p-6 text-white shadow-2xl shadow-black/20 sm:p-7">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Step 2 of 2</p>
          <h2 id="step2" className="mt-1 text-2xl font-extrabold tracking-tight">Your details</h2>
          <p className="mt-1 text-sm text-white/60">So we know who to send the priced invoice to.</p>

          <div className="mt-5 space-y-4 text-ink">
            <div className="rounded-2xl bg-cream p-4 space-y-4">
              <Field id="f-name" label="Your name *" error={errors.customer_name}>
                <input id="f-name" value={form.customer_name} onChange={set("customer_name")} autoComplete="name" maxLength={120} aria-describedby="f-name-msg" aria-invalid={Boolean(errors.customer_name)} className={`${inputClass} ${errors.customer_name ? "border-red-500" : "border-line"}`} />
              </Field>
              <Field id="f-phone" label="Phone number *" hint="We call or WhatsApp this number to confirm." error={errors.phone}>
                <input id="f-phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" maxLength={30} aria-describedby="f-phone-msg" aria-invalid={Boolean(errors.phone)} className={`${inputClass} ${errors.phone ? "border-red-500" : "border-line"}`} />
              </Field>
              <Field id="f-email" label="Email (optional)" hint="We email you a copy of the receipt." error={errors.email}>
                <input id="f-email" type="email" value={form.email} onChange={set("email")} autoComplete="email" maxLength={200} aria-describedby="f-email-msg" aria-invalid={Boolean(errors.email)} className={`${inputClass} ${errors.email ? "border-red-500" : "border-line"}`} />
              </Field>
              <Field id="f-company" label="Company (optional)">
                <input id="f-company" value={form.company} onChange={set("company")} autoComplete="organization" maxLength={160} className={`${inputClass} border-line`} />
              </Field>
              <fieldset>
                <legend className="mb-1.5 block text-sm font-bold">How will you get it?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["pickup", "I will collect", "Pick it up from us"],
                    ["bike", "Send by bike", "Delivered to you"],
                  ] as const).map(([value, title, sub]) => {
                    const on = form.delivery_method === value;
                    return (
                      <label key={value} className={`relative cursor-pointer rounded-xl border-2 bg-white p-3 text-sm transition ${on ? "border-brand" : "border-line hover:border-ink/30"}`}>
                        <input type="radio" name="delivery_method" value={value} checked={on} onChange={() => setForm((f) => ({ ...f, delivery_method: value }))} className="sr-only" />
                        <span className="block font-bold">{title}</span>
                        <span className="block text-muted">{sub}</span>
                        {on && <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white"><Check size={13} aria-hidden /></span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <Field id="f-delivery" label={form.delivery_method === "bike" ? "Delivery address *" : "Town or address (optional)"} error={errors.delivery}>
                <input id="f-delivery" value={form.delivery} onChange={set("delivery")} maxLength={300} aria-describedby="f-delivery-msg" aria-invalid={Boolean(errors.delivery)} className={`${inputClass} ${errors.delivery ? "border-red-500" : "border-line"}`} />
              </Field>
              <Field id="f-notes" label="Anything else? (optional)" hint="Machine model, urgency, a part not listed…">
                <textarea id="f-notes" value={form.notes} onChange={set("notes")} maxLength={1000} rows={3} className={`${inputClass} border-line`} />
              </Field>
              {/* A bot trap: hidden from people and from screen readers; bots fill it, and are turned away. */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Leave this empty
                  <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
                </label>
              </div>
            </div>
          </div>

          {failure && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-500/15 p-3 text-sm font-medium text-red-200">
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden /> {failure}
            </p>
          )}

          <button
            type="submit"
            disabled={sending || !ready || items.length === 0}
            className="shine mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-base font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? <Loader2 className="animate-spin" size={20} aria-hidden /> : <Send size={20} aria-hidden />}
            {sending ? "Sending your order…" : `Send my order (${lineCount} ${lineCount === 1 ? "part" : "parts"}, ${totalQty} in all)`}
          </button>
          <p className="mt-3 text-center text-xs text-white/50">
            This sends an order request, not a payment. We confirm availability and send you a priced invoice.
          </p>
        </div>
      </section>
    </form>
  );
}
