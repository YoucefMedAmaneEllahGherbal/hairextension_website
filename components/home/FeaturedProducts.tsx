import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductImage, ProductVariant } from "@prisma/client";

type ProductWithRelations = Product & {
  images: ProductImage[];
  variants: ProductVariant[];
};

interface FeaturedProductsProps {
  products: ProductWithRelations[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  if (products.length === 0) return null;

  return (
    <section className="py-16 lg:py-24" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-gold flex items-center gap-2 mb-2">
              <span className="w-6 h-px bg-gold" aria-hidden />
              Nos coups de cœur
            </span>
            <h2
              id="featured-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-brown"
            >
              Produits vedettes
            </h2>
          </div>
          <Link
            href="/produits"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-dark transition-colors"
          >
            Voir tout
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => {
            const image = product.images[0];
            const lowestVariant = product.variants[0];

            return (
              <Link
                key={product.id}
                href={`/produits/${product.slug}`}
                className="card group block hover:shadow-lg transition-shadow duration-300"
              >
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden bg-beige">
                  {image ? (
                    <Image
                      src={image.url}
                      alt={image.alt || product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-beige">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-beige-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-brown/0 group-hover:bg-brown/10 transition-colors duration-300" aria-hidden />
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-charcoal leading-tight group-hover:text-gold transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                  {lowestVariant && (
                    <p className="mt-1.5 text-sm font-bold text-gold">
                      À partir de {formatPrice(lowestVariant.priceInCents)}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile link */}
        <div className="mt-8 text-center sm:hidden">
          <Link href="/produits" className="btn-outline text-sm">
            Voir tous les produits
          </Link>
        </div>
      </div>
    </section>
  );
}
