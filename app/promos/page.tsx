import type { Metadata } from "next";
import { getPromos } from "@/lib/inventory";
import PromosClient from "@/components/PromosClient";

export const metadata: Metadata = {
  title: "Promos — parts on offer",
  description: "Printing press spare parts on offer right now at Printex Engineers. Add them to your basket and send your order.",
  alternates: { canonical: "/promos" },
};

// Offers change when the team edits them in the inventory, so rebuild every minute.
export const revalidate = 60;

export default async function PromosPage() {
  const promos = await getPromos();
  return <PromosClient promos={promos} />;
}
