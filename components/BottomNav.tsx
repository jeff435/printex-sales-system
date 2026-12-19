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
    <nav
      aria-label="Shop"
      className="fixed inset-x-0 bottom-0 z-40 bg-white text-ink shadow-[0_-8px_28px_-12px_rgba(60,35,5,0.28)] print:hidden md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const on = active(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold transition ${on ? "text-brand" : "text-ink/55"}`}>
                <span className={`relative flex h-8 w-12 items-center justify-center rounded-full transition ${on ? "bg-brand/15" : ""}`}>
                  <Icon size={21} aria-hidden />
                  {href === "/order" && shown > 0 && (
                    <span className="absolute -right-0.5 -top-1 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold leading-4 text-white">
                      {shown > 99 ? "99+" : shown}
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
