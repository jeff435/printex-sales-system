import type { Metadata } from "next";
import OrderClient from "@/components/OrderClient";

// A personal page (the visitor's own list): nothing here should be indexed.
export const metadata: Metadata = {
  title: "Your order list",
  description: "Check the parts you picked, add your details and send your order to Printex Engineers.",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <div className="bg-cream pb-24 pt-36">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Order</p>
        <h1 className="mt-3 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">
          Your <span className="serif text-[1.1em] font-normal text-brand">order list.</span>
        </h1>
        <p className="prose-lines mt-4 text-lg text-muted">
          Two quick steps. We reply with availability and a priced invoice, and you get a receipt with a reference straight away.
        </p>
        <div className="mt-10">
          <OrderClient />
        </div>
      </div>
    </div>
  );
}
