import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductImage, ProductVariant, Category } from "@prisma/client";

export type ProductWithFullData = Product & {
  category?: Category;
  images: ProductImage[];
  variants: ProductVariant[];
};

interface ProductCardProps {
  product: ProductWithFullData;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];
  const lowestPrice = product.variants.length > 0
    ? Math.min(...product.variants.map((v) => v.priceInCents))
    : 0;

  // Extract unique lengths and colors for badge preview
  const uniqueLengths = Array.from(
    new Set(product.variants.map((v) => v.length).filter(Boolean))
  );
  const uniqueColors = Array.from(
    new Set(product.variants.map((v) => v.color).filter(Boolean))
  );

  return (
    <Link
      href={`/produits/${product.slug}`}
      className="card group flex flex-col h-full hover:shadow-xl transition-all duration-300"
    >
      {/* Image container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-beige">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-beige text-muted">
            <span className="text-sm">Pas d&apos;image</span>
          </div>
        )}

        {/* Badges overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.featured && (
            <span className="bg-gold text-white text-[0.7rem] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Coup de cœur
            </span>
          )}
          {product.category && (
            <span className="bg-white/90 backdrop-blur-sm text-brown text-[0.7rem] font-medium px-2.5 py-0.5 rounded-full shadow-sm">
              {product.category.name}
            </span>
          )}
        </div>

        {/* Hover quick action overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="text-xs text-white font-medium bg-brown/80 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow-md">
            Découvrir les options &rarr;
          </span>
        </div>
      </div>

      {/* Product info */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h3 className="font-heading text-base font-bold text-charcoal group-hover:text-gold transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>

          {/* Variants preview summary */}
          {(uniqueLengths.length > 0 || uniqueColors.length > 0) && (
            <p className="text-xs text-muted mt-1.5 flex items-center gap-1.5 flex-wrap">
              {uniqueLengths.length > 0 && (
                <span>
                  {uniqueLengths.length} longueur{uniqueLengths.length > 1 ? "s" : ""}
                </span>
              )}
              {uniqueLengths.length > 0 && uniqueColors.length > 0 && <span>•</span>}
              {uniqueColors.length > 0 && (
                <span>
                  {uniqueColors.length} couleur{uniqueColors.length > 1 ? "s" : ""}
                </span>
              )}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-border/60 flex items-baseline justify-between">
          <span className="text-xs text-muted uppercase tracking-wider">À partir de</span>
          <span className="font-bold text-base text-gold">
            {formatPrice(lowestPrice)}{" "}
            <span className="text-[10px] font-normal text-muted">TTC</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
