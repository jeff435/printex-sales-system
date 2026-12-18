"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// The visitor's order list. It lives in the browser only (localStorage) — nothing is sent anywhere
// until they press "Send my order". No prices are held: the website shows none.

export interface CartItem {
  slug: string;
  name: string;
  part_number: string | null;
  thumbnail: string | null; // an address a browser can open, or null
  quantity: number;
}

export const MAX_LINES = 40; // the inventory accepts at most this many lines per order
export const MAX_QTY = 9999;
const KEY = "printex-cart-v1";

interface CartApi {
  items: CartItem[];
  ready: boolean; // false until the saved list has been read (avoids a flash of "empty")
  count: number; // total quantity across lines
  has: (slug: string) => boolean;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => "added" | "full";
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartApi | null>(null);

const clampQty = (n: number) => (Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, Math.floor(n))) : 1);

function read(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const out: CartItem[] = [];
    for (const x of data) {
      if (!x || typeof x !== "object") continue;
      const o = x as Record<string, unknown>;
      if (typeof o.slug !== "string" || typeof o.name !== "string") continue;
      out.push({
        slug: o.slug,
        name: o.name,
        part_number: typeof o.part_number === "string" ? o.part_number : null,
        thumbnail: typeof o.thumbnail === "string" ? o.thumbnail : null,
        quantity: clampQty(Number(o.quantity)),
      });
      if (out.length >= MAX_LINES) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read());
    setReady(true);
    // Another tab changed the list: follow it.
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // private mode / storage full: the list still works for this visit
    }
  }, [items, ready]);

  const has = useCallback((slug: string) => items.some((i) => i.slug === slug), [items]);

  const add = useCallback<CartApi["add"]>(
    (item, quantity = 1) => {
      if (!items.some((i) => i.slug === item.slug) && items.length >= MAX_LINES) return "full";
      setItems((prev) => {
        const found = prev.find((i) => i.slug === item.slug);
        if (found) return prev.map((i) => (i.slug === item.slug ? { ...i, quantity: clampQty(i.quantity + quantity) } : i));
        if (prev.length >= MAX_LINES) return prev;
        return [...prev, { ...item, quantity: clampQty(quantity) }];
      });
      return "added";
    },
    [items],
  );

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, quantity: clampQty(quantity) } : i)));
  }, []);

  const remove = useCallback((slug: string) => setItems((prev) => prev.filter((i) => i.slug !== slug)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartApi>(
    () => ({ items, ready, count: items.reduce((n, i) => n + i.quantity, 0), has, add, setQuantity, remove, clear }),
    [items, ready, has, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
