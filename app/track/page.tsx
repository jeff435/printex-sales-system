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
    <div className="relative overflow-hidden bg-night pb-28 pt-36 text-white">
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
          Track your <span className="serif ember-text text-[1.1em] font-normal">order.</span>
        </h1>
        <p className="prose-lines mt-5 text-lg text-white/70">Follow your parts from our shelf to your door.</p>
        <div className="mt-10">
          <Suspense fallback={<p className="text-white/60">Loading…</p>}>
            <TrackClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
