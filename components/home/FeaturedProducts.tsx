import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import Reveal from "@/components/ui/Reveal";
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
    <section className="relative py-16 lg:py-24" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal>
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
                Les best-sellers de la saison
              </h2>
              <p className="mt-2 text-sm text-muted max-w-lg">
                Les modèles les plus commandés par nos clientes, sélectionnés
                pour leur tombé naturel et leur tenue dans le temps.
              </p>
            </div>
            <Link
              href="/produits"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-dark transition-colors group"
            >
              Voir tout
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </Reveal>

        {/* Product grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => {
            const image = product.images[0];
            const lowestVariant = product.variants[0];

            return (
              <Reveal key={product.id} delay={index * 90} className="h-full">
                <Link
                  href={`/produits/${product.slug}`}
                  className="card card-lift group flex flex-col h-full"
                >
                  {/* Image */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-beige">
                    {image ? (
                      <Image
                        src={image.url}
                        alt={image.alt || product.name}
                        fill
                        className="object-cover group-hover:scale-[1.07] transition-transform duration-[900ms] ease-out"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-beige">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-beige-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Highlight badge */}
                    <span className="absolute top-3 left-3 z-10 bg-gold text-white text-[0.65rem] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      Coup de cœur
                    </span>

                    {/* Gradient + reveal CTA on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-brown/60 via-brown/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden />
                    <div className="absolute inset-x-0 bottom-0 p-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                      <span className="flex items-center justify-center gap-2 w-full rounded-full bg-surface/95 backdrop-blur px-3 py-2 text-[0.72rem] font-semibold text-brown shadow-md">
                        Voir le produit
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 flex flex-col flex-1 justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-charcoal leading-snug group-hover:text-gold transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      {product.variants.length > 1 && (
                        <p className="mt-1 text-[0.7rem] text-muted">
                          {product.variants.length} options disponibles
                        </p>
                      )}
                    </div>
                    {lowestVariant && (
                      <p className="text-sm font-bold text-gold">
                        <span className="text-[0.68rem] font-normal text-muted block">
                          À partir de
                        </span>
                        {formatPrice(lowestVariant.priceInCents)}
                      </p>
                    )}
                  </div>
                </Link>
              </Reveal>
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
