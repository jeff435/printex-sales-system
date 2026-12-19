"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useCart, type CartItem } from "@/lib/cart";
import { sendEvent } from "@/components/Beacon";

// The round orange "+" on a product card: one tap puts the part in the basket.
export default function QuickAdd({ part }: { part: Omit<CartItem, "quantity"> }) {
  const { add, has, ready } = useCart();
  const [flash, setFlash] = useState<"added" | "full" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const inList = ready && has(part.slug);
  const press = () => {
    const result = add(part, 1);
    setFlash(result);
    if (result === "added") sendEvent({ kind: "add", slug: part.slug });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(null), 2000);
  };
  const label = flash === "full" ? "Basket full" : flash === "added" ? `${part.name} added to basket` : inList ? `Add another ${part.name}` : `Add ${part.name} to basket`;

  return (
    <button
      type="button"
      onClick={press}
      aria-label={label}
      title={flash === "full" ? "Your basket is full (40 different parts)" : label}
      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg shadow-brand/30 transition active:scale-95 ${
        flash === "full" ? "bg-ink" : "bg-brand hover:bg-brand-dark"
      }`}
    >
      {flash === "added" || (inList && !flash) ? <Check size={24} aria-hidden /> : <Plus size={26} aria-hidden />}
      <span className="sr-only" aria-live="polite">{flash === "added" ? "Added" : flash === "full" ? "Basket full" : ""}</span>
    </button>
  );
}
