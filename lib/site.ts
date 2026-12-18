// One place for the business details. Nothing here is invented: the address is the
// one printed on Printex's own invoices, and contact channels come from environment
// variables — a channel that is not set simply does not show up on the site.

const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || fromVercel || "http://localhost:3000").replace(/\/+$/, "");

const text = (v: string | undefined) => (v ?? "").trim();

export const SITE = {
  name: "Printex Engineers",
  legalName: "Printex Engineers Limited",
  tagline: "Genuine printing press spare parts",
  description:
    "Genuine printing press spare parts — valves, cylinders, bearings, grippers and more — supplied from Nairobi, Kenya.",
  address: {
    street: "P.O. Box 5800-00200",
    city: "Nairobi",
    country: "Kenya",
    countryCode: "KE",
  },
  phone: text(process.env.NEXT_PUBLIC_PHONE),
  // digits only, with country code — what wa.me expects
  whatsapp: text(process.env.NEXT_PUBLIC_WHATSAPP).replace(/\D/g, ""),
  email: text(process.env.NEXT_PUBLIC_EMAIL),
};

/** The phone number reduced to what a tel: link accepts. */
export const phoneHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");

export const hasContactChannel = Boolean(SITE.phone || SITE.whatsapp || SITE.email);
