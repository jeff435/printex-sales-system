import type { Metadata } from "next";
import OrderClient from "@/components/OrderClient";

// A personal page (the visitor's own list): nothing here should be indexed.
export const metadata: Metadata = {
  title: "Your basket",
  description: "Check the parts you picked, add your details and send your order to Printex Engineers.",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <div className="bg-cream pb-16 pt-6 text-ink">
      <div className="mx-auto max-w-6xl px-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Basket</h1>
        <p className="prose-lines mt-1 text-muted">
          Two quick steps. We reply with availability and a priced invoice, and you get a receipt with a reference straight away.
        </p>
        <div className="mt-6">
          <OrderClient />
        </div>
      </div>
    </div>
  );
}
