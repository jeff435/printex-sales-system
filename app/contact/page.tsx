import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, hasContactChannel, phoneHref } from "@/lib/site";
import EnquiryButtons from "@/components/EnquiryButtons";

export const metadata: Metadata = {
  title: "Contact us & request a quote",
  description: `Contact ${SITE.legalName} in ${SITE.address.city}, ${SITE.address.country} for printing press spare parts and quotes.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Contact us</h1>
      <p className="prose-lines mt-3 text-lg text-muted">
        Tell us the part name or number (and the machine it is for) and we will reply with the price and availability.
      </p>

      <div className="mt-6">
        <EnquiryButtons />
      </div>

      <ul className="mt-10 space-y-4 text-lg">
        <li className="flex items-start gap-3">
          <MapPin className="mt-1 shrink-0 text-brand" size={20} aria-hidden />
          <span>{SITE.legalName}<br />{SITE.address.street}<br />{SITE.address.city}, {SITE.address.country}</span>
        </li>
        {SITE.phone && (
          <li className="flex items-center gap-3">
            <Phone className="shrink-0 text-brand" size={20} aria-hidden />
            <a href={phoneHref(SITE.phone)} className="font-semibold hover:text-brand">{SITE.phone}</a>
          </li>
        )}
        {SITE.whatsapp && (
          <li className="flex items-center gap-3">
            <MessageCircle className="shrink-0 text-brand" size={20} aria-hidden />
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-brand">
              Chat on WhatsApp
            </a>
          </li>
        )}
        {SITE.email && (
          <li className="flex items-center gap-3">
            <Mail className="shrink-0 text-brand" size={20} aria-hidden />
            <a href={`mailto:${SITE.email}`} className="font-semibold hover:text-brand">{SITE.email}</a>
          </li>
        )}
      </ul>

      {!hasContactChannel && (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-5 text-muted">
          Our phone and email details are being added to this page. Please visit us at the address above.
        </p>
      )}
    </div>
  );
}
