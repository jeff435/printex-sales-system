"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { MAX_QTY, useCart, type CartItem } from "@/lib/cart";
import { sendEvent } from "@/components/Beacon";

type Part = Omit<CartItem, "quantity">;

// "Add to basket" for one part. On a card it is a single button; on the part page it also has a
// quantity box. The button says what happened ("Added") and what the next step is.
export default function AddToOrder({
  part,
  variant = "card",
  tone = "light",
}: {
  part: Part;
  variant?: "card" | "full";
  tone?: "light" | "glass";
}) {
  const { add, has, ready } = useCart();
  const [qty, setQty] = useState(1);
  const [flash, setFlash] = useState<"added" | "full" | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const inList = ready && has(part.slug);

  const press = () => {
    const result = add(part, variant === "full" ? qty : 1);
    setFlash(result);
    if (result === "added") sendEvent({ kind: "add", slug: part.slug });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(null), 2200);
  };

  const label =
    flash === "added" ? "Added" : flash === "full" ? "Basket full" : inList ? "Add another" : "Add to basket";

  if (variant === "card") {
    return (
      <button
        type="button"
        onClick={press}
        className={`relative z-10 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-sm font-bold transition ${
          flash === "added" || inList
            ? tone === "glass"
              ? "border border-brand bg-brand/25 text-white"
              : "border border-brand bg-brand/10 text-brand"
            : tone === "glass"
              ? "bg-white/10 text-white hover:border-brand hover:bg-brand"
              : "bg-ink text-white hover:bg-brand"
        }`}
      >
        {flash === "added" || inList ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
        <span aria-live="polite">{label}</span>
      </button>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="inline-flex items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="One fewer"
            className="px-3.5 py-3 text-ink transition hover:text-brand"
          >
            <Minus size={16} aria-hidden />
          </button>
          <label className="sr-only" htmlFor={`qty-${part.slug}`}>Quantity</label>
          <input
            id={`qty-${part.slug}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QTY}
            value={qty}
            onChange={(e) => {
              const n = Math.floor(Number(e.target.value));
              setQty(Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : 1);
            }}
            className="w-14 bg-transparent py-3 text-center text-base font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
            aria-label="One more"
            className="px-3.5 py-3 text-ink transition hover:text-brand"
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>
        <button
          type="button"
          onClick={press}
          className="shine inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-base font-bold text-white transition hover:bg-brand-dark"
        >
          {flash === "added" ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
          <span aria-live="polite">{label}</span>
        </button>
      </div>
      {inList && (
        <p className="mt-3 text-sm text-muted">
          This part is in your basket.{" "}
          <Link href="/order" className="font-semibold text-brand hover:underline">
            Review and send your order →
          </Link>
        </p>
      )}
    </div>
  );
}
