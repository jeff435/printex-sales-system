import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { SITE, phoneHref, hasContactChannel } from "@/lib/site";

// "Request a quote" for one part, through whichever channels Printex has configured.
// WhatsApp opens with the part's name, number and page already typed in, so the customer
// only presses send. A channel that is not configured never shows up.
export default function EnquiryButtons({
  partName,
  partNumber,
  pageUrl,
  size = "large",
}: {
  partName?: string;
  partNumber?: string | null;
  pageUrl?: string;
  size?: "large" | "small";
}) {
  const pad = size === "large" ? "px-5 py-3 text-base" : "px-4 py-2.5 text-sm";
  const about = partName
    ? `${partName}${partNumber ? ` (part no. ${partNumber})` : ""}`
    : "a part";
  const message = `Hello Printex, I would like a quote for ${about}.${pageUrl ? `\n${pageUrl}` : ""}`;

  if (!hasContactChannel) {
    return (
      <Link href="/contact" className={`inline-flex items-center justify-center rounded-xl bg-brand font-semibold text-white transition hover:bg-brand-dark ${pad}`}>
        Contact us for a quote
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {SITE.whatsapp && (
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 rounded-xl bg-brand font-semibold text-white transition hover:bg-brand-dark ${pad}`}
        >
          <MessageCircle size={18} aria-hidden /> Request a quote on WhatsApp
        </a>
      )}
      {SITE.phone && (
        <a
          href={phoneHref(SITE.phone)}
          className={`inline-flex items-center gap-2 rounded-xl border border-line font-semibold transition hover:border-brand hover:text-brand ${pad}`}
        >
          <Phone size={18} aria-hidden /> Call {SITE.phone}
        </a>
      )}
      {SITE.email && (
        <a
          href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Quote request: ${about}`)}&body=${encodeURIComponent(message)}`}
          className={`inline-flex items-center gap-2 rounded-xl border border-line font-semibold transition hover:border-brand hover:text-brand ${pad}`}
        >
          <Mail size={18} aria-hidden /> Email us
        </a>
      )}
    </div>
  );
}
