import type { Metadata } from "next";
import { Suspense } from "react";
import ReceiptClient from "@/components/ReceiptClient";

export const metadata: Metadata = {
  title: "Your order receipt",
  robots: { index: false, follow: false },
};

export default function ReceiptPage() {
  return (
    <div className="bg-cream pb-24 pt-36 print:bg-white print:pb-0 print:pt-0">
      <div className="mx-auto max-w-3xl px-4">
        <Suspense fallback={<p className="text-muted">Loading your receipt…</p>}>
          <ReceiptClient />
        </Suspense>
      </div>
    </div>
  );
}
