import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Assistant from "@/components/Assistant";
import BottomNav from "@/components/BottomNav";
import Beacon from "@/components/Beacon";
import { CartProvider } from "@/lib/cart";
import { SITE, SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/format";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// The italic serif used for the accent word in headlines.
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

// Pages ask the inventory for data, which can be asleep for up to a minute. Give each
// render long enough to wait for it (Vercel's default is shorter).
export const maxDuration = 60;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f58220",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE.name} — ${SITE.tagline} in Nairobi, Kenya`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  // No site-wide canonical here on purpose: a root "/" would tell Google every page is a copy
  // of the home page. Each page sets its own `alternates.canonical`.
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_KE",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/opengraph-image"],
  },
};

// Tells search engines what this business is and where it is, on every page.
const businessSchema = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: SITE.legalName,
  alternateName: SITE.name,
  description: SITE.description,
  url: SITE_URL,
  address: {
    "@type": "PostalAddress",
    postOfficeBoxNumber: "5800-00200",
    addressLocality: SITE.address.city,
    addressCountry: SITE.address.countryCode,
  },
  areaServed: SITE.address.countryCode,
  ...(SITE.phone ? { telephone: SITE.phone } : {}),
  ...(SITE.email ? { email: SITE.email } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" className={`${inter.variable} ${instrument.variable}`}>
      <body className="pb-tabbar flex min-h-svh flex-col bg-night">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(businessSchema) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold"
        >
          Skip to content
        </a>
        <CartProvider>
          <Header />
          <main id="main" className="flex-1 bg-cream">
            {children}
          </main>
          <Footer />
          <Assistant />
          <BottomNav />
          <Beacon />
        </CartProvider>
      </body>
    </html>
  );
}
