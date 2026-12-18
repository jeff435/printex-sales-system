"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { useCart } from "@/lib/cart";

// The order-list shortcut in the header, with how many parts are on it.
export default function CartButton() {
  const { count, ready } = useCart();
  const shown = ready ? count : 0;
  return (
    <Link
      href="/order"
      aria-label={shown > 0 ? `Your order list, ${shown} ${shown === 1 ? "part" : "parts"}` : "Your order list, empty"}
      className="relative inline-flex items-center gap-2 rounded-xl bg-brand px-3.5 py-2 text-sm font-bold text-white transition hover:bg-brand-dark"
    >
      <ClipboardList size={17} aria-hidden />
      <span className="hidden sm:inline">Order list</span>
      {shown > 0 && (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-brand">
          {shown > 99 ? "99+" : shown}
        </span>
      )}
    </Link>
  );
}
