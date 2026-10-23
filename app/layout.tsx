import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/layout/CookieBanner";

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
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
    "luxe hair",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Luxe Hair Paris",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-cream antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
