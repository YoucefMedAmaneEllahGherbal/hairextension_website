import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductGallery from "@/components/products/ProductGallery";
import ProductOrderBox from "@/components/products/ProductOrderBox";
import ProductTabs from "@/components/products/ProductTabs";
import ProductCard from "@/components/products/ProductCard";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-pulse space-y-8">
      <div className="h-4 bg-beige w-48 rounded" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-[3/4] bg-beige rounded-2xl" />
        <div className="space-y-4">
          <div className="h-8 bg-beige w-3/4 rounded" />
          <div className="h-20 bg-beige rounded" />
          <div className="h-48 bg-beige rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { active: true, archived: false },
    select: { slug: true },
  });
  return products.map((product) => ({
    slug: product.slug,
  }));
}

async function getProduct(slug: string) {
  "use cache";
  return prisma.product.findFirst({
    where: { slug, active: true, archived: false },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      variants: { orderBy: { priceInCents: "asc" } },
    },
  });
}

async function getRelatedProducts(categoryId: string, currentId: string) {
  "use cache";
  return prisma.product.findMany({
    where: {
      categoryId,
      id: { not: currentId },
      active: true,
      archived: false,
    },
    include: {
      category: true,
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: { orderBy: { priceInCents: "asc" } },
    },
    take: 3,
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Produit non trouvé",
      description: "Le produit demandé n'existe pas ou n'est plus disponible.",
    };
  }

  const primaryImage = product.images[0]?.url || "/og-image.jpg";

  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: `/produits/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | Luxe Hair Paris`,
      description: product.description,
      images: [{ url: primaryImage, width: 800, height: 1060 }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Luxe Hair Paris`,
      description: product.description,
      images: [primaryImage],
    },
  };
}

async function ProductDetailContent({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product || product.archived) {
    notFound();
  }

  // Fetch related products from same category
  const relatedProducts = await getRelatedProducts(product.categoryId, product.id);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://luxe-hair.fr";

  // JSON-LD structured data for SEO (Product + BreadcrumbList)
  const lowestVariant = product.variants[0];
  const highestVariant = product.variants[product.variants.length - 1];
  // Derived from cached product data (not the current clock) so the route can
  // be prerendered: "valid until the end of next year".
  const priceValidUntil = `${product.updatedAt.getFullYear() + 1}-12-31`;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => img.url),
    category: product.category.name,
    brand: {
      "@type": "Brand",
      name: "Luxe Hair Paris",
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: lowestVariant ? (lowestVariant.priceInCents / 100).toFixed(2) : "0.00",
      highPrice: highestVariant ? (highestVariant.priceInCents / 100).toFixed(2) : "0.00",
      offerCount: product.variants.length,
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      priceValidUntil,
      url: `${siteUrl}/produits/${product.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category.name,
        item: `${siteUrl}/produits?categorie=${product.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${siteUrl}/produits/${product.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* JSON-LD Script tags */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Fil d'Ariane" className="mb-8 text-xs text-muted">
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <Link href="/" className="hover:text-gold transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/produits" className="hover:text-gold transition-colors">
              Catalogue
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/produits?categorie=${product.category.slug}`}
              className="hover:text-gold transition-colors"
            >
              {product.category.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-charcoal font-medium truncate max-w-xs" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Main product presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* Left: Gallery */}
        <ProductGallery images={product.images} productName={product.name} />

        {/* Right: Product details & Order Box */}
        <div className="flex flex-col gap-6">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-gold block mb-2">
              {product.category.name}
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown leading-tight">
              {product.name}
            </h1>
            <p className="mt-3 text-sm text-muted leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Interactive Order Box */}
          <ProductOrderBox
            productId={product.id}
            productName={product.name}
            productSlug={product.slug}
            primaryImageUrl={product.images[0]?.url}
            variants={product.variants}
          />
        </div>
      </div>

      {/* Product tabs (Description, Care, Shipping) */}
      <ProductTabs description={product.description} />

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-border">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold tracking-widest uppercase text-gold">
                Suggestions
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-brown mt-1">
                Vous aimerez aussi
              </h2>
            </div>
            <Link
              href={`/produits?categorie=${product.category.slug}`}
              className="text-sm font-semibold text-gold hover:text-gold-dark transition-colors"
            >
              Voir la catégorie &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
