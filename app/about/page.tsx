import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "About us",
  description: `${SITE.legalName} supplies printing press spare parts from Nairobi, Kenya — valves, cylinders, bearings, grippers and more.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">About {SITE.name}</h1>
      <div className="prose-lines mt-5 space-y-4 text-lg text-muted">
        <p>
          {SITE.legalName} supplies spare parts for printing presses from our base in {SITE.address.city}, {SITE.address.country}.
          Our range includes valves, cylinders, bearings, grippers and many other parts that keep a press running.
        </p>
        <p>
          Every part on this website comes straight from our own stock records, so the part numbers and availability you see are
          the ones we work with. If something is not on the shelf, we can usually source it for you.
        </p>
        <p>
          Not sure which part you need? Send us the machine and any number printed on the old part, or a photo, and we will help you
          identify it.
        </p>
      </div>
      <div className="mt-8">
        <EnquiryButtons />
      </div>
      <p className="mt-8">
        <Link href="/parts" className="font-semibold text-brand hover:underline">Browse all parts →</Link>
      </p>
    </div>
  );
}
