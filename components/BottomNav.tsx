"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgePercent, Home, LayoutGrid, ShoppingBasket, UserRound } from "lucide-react";
import { useCart } from "@/lib/cart";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/promos", label: "Promos", icon: BadgePercent },
  { href: "/order", label: "Basket", icon: ShoppingBasket },
  { href: "/account", label: "Profile", icon: UserRound },
] as const;

// The tab bar at the bottom of a phone: Home, Categories, Promos, Basket, Profile.
export default function BottomNav() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const shown = ready ? count : 0;

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 print:hidden" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
      <nav aria-label="Shop" className="pointer-events-auto w-full max-w-md rounded-full bg-[#14171d]/95 p-2 text-white shadow-[0_12px_40px_-8px_rgba(0,0,0,0.55)] ring-1 ring-white/10 backdrop-blur-xl">
        <ul className="grid grid-cols-5 gap-1">
          {TABS.map(({ href, label, icon: Icon }) => {
            const on = active(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  aria-label={label}
                  title={label}
                  className={`relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full transition ${on ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon size={22} aria-hidden className={on ? "text-brand" : ""} />
                  <span className={`text-[10px] font-semibold leading-none ${on ? "" : "hidden min-[380px]:block"}`}>{label}</span>
                  {href === "/order" && shown > 0 && (
                    <span className="absolute right-2 top-1 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold leading-4 text-white">
                      {shown > 99 ? "99+" : shown}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}