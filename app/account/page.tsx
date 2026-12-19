import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "My orders",
  description: "Your Printex orders on this device, with receipts and live progress.",
  alternates: { canonical: "/account" },
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <div className="relative overflow-hidden bg-night pb-28 pt-36 text-white">
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-4xl px-4">
        <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
          My <span className="serif ember-text text-[1.1em] font-normal">orders.</span>
        </h1>
        <div className="mt-10">
          <AccountClient />
        </div>
      </div>
    </div>
  );
}
