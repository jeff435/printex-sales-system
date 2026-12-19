import type { Metadata } from "next";
import AccountClient from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Profile and my orders",
  description: "Your Printex orders on this device, with receipts and live progress.",
  alternates: { canonical: "/account" },
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <div className="bg-white pb-10 pt-6 text-ink">
      <div className="mx-auto max-w-2xl px-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Profile</h1>
        <div className="mt-6">
          <AccountClient />
        </div>
      </div>
    </div>
  );
}
