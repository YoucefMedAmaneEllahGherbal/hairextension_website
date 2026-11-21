import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/layout/CookieBanner";

import { shopConfig } from "@/lib/shop-config";

// Playfair Display – elegant serif for headings
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

// Inter – clean sans-serif for body text
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Luxe Hair Paris – Extensions & Perruques Naturelles",
    template: "%s | Luxe Hair Paris",
  },
  description:
    "Boutique en ligne spécialisée en extensions de cheveux naturels et perruques haut de gamme. Clip-in, tape-in, micro-ring, kératine. Livraison rapide en France.",
  keywords: [
    "extensions cheveux",
    "extensions naturelles",
    "clip-in",
    "tape-in",
    "perruque",
    "extensions france",
    "luxe hair paris",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Luxe Hair Paris",
    title: "Luxe Hair Paris – Extensions & Perruques Naturelles",
    description:
      "Boutique en ligne spécialisée en extensions de cheveux naturels et perruques haut de gamme. Livraison rapide en France.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Luxe Hair Paris" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxe Hair Paris – Extensions & Perruques Naturelles",
    description:
      "Extensions de cheveux 100 % naturels remy et perruques haut de gamme.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: shopConfig.name,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  email: shopConfig.contactEmail,
  telephone: shopConfig.supportPhone,
  address: {
    "@type": "PostalAddress",
    streetAddress: shopConfig.address.street,
    addressLocality: shopConfig.address.city,
    postalCode: shopConfig.address.postalCode,
    addressCountry: "FR",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: shopConfig.supportPhone,
    contactType: "customer service",
    availableLanguage: "French",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${inter.variable} h-full`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-cream antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-brown focus:text-cream focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-gold font-medium text-xs"
        >
          Aller au contenu principal
        </a>
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
