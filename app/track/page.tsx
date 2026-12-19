import type { Metadata } from "next";
import { Suspense } from "react";
import TrackClient from "@/components/TrackClient";

export const metadata: Metadata = {
  title: "Track your order",
  description: "See where your Printex order is: received, created, packaging, on its way, received.",
  alternates: { canonical: "/track" },
  robots: { index: false },
};

export default function TrackPage() {
  return (
    <div className="bg-white pb-10 pt-6 text-ink">
      <div className="mx-auto max-w-2xl px-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Track order</h1>
        <p className="mt-1 text-muted">Follow your parts from our shelf to your door.</p>
        <div className="mt-6">
          <Suspense fallback={<p className="text-muted">Loading…</p>}>
            <TrackClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
