import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import TrustBadges from "@/components/home/TrustBadges";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CategoryGrid from "@/components/home/CategoryGrid";
import PromoBanner from "@/components/home/PromoBanner";
import Testimonials from "@/components/home/Testimonials";
import WhyUs from "@/components/home/WhyUs";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Luxe Hair Paris – Extensions & Perruques Naturelles",
  description:
    "Découvrez notre collection d'extensions et perruques en cheveux naturels 100 % remy. Livraison rapide en France. Clip-in, tape-in, micro-ring, kératine et perruques.",
  openGraph: {
    title: "Luxe Hair Paris – Extensions & Perruques Naturelles",
    description:
      "Extensions et perruques en cheveux naturels de qualité premium. Livraison rapide en France.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

async function getFeaturedProducts() {
  "use cache";
  return prisma.product.findMany({
    where: { featured: true, active: true, archived: false },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: { orderBy: { priceInCents: "asc" } },
    },
    take: 4,
  });
}

async function getCategories() {
  "use cache";
  return prisma.category.findMany({
    include: {
      _count: { select: { products: true } },
    },
  });
}

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <>
      <HeroBanner />
      <TrustBadges />
      <FeaturedProducts products={featuredProducts} />
      <CategoryGrid categories={categories} />
      <PromoBanner />
      <Testimonials />
      <WhyUs />
    </>
  );
}
