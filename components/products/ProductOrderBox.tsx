"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { getColorSwatch } from "@/lib/color-swatches";
import { useCartStore } from "@/lib/cart-store";
import {
  CheckIcon,
  LockIcon,
  PackageIcon,
  ReturnIcon,
} from "@/components/ui/ShopIcons";
import type { ProductVariant } from "@prisma/client";

interface ProductOrderBoxProps {
  productId: string;
  productName: string;
  productSlug: string;
  primaryImageUrl?: string;
  variants: ProductVariant[];
}

export default function ProductOrderBox({
  productName,
  productSlug,
  primaryImageUrl,
  variants,
}: ProductOrderBoxProps) {
  const addItem = useCartStore((s) => s.addItem);

  // Available lengths and colors from variants
  const lengths = Array.from(
    new Set(variants.map((v) => v.length).filter(Boolean))
  ) as string[];
  lengths.sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));

  const colors = Array.from(
    new Set(variants.map((v) => v.color).filter(Boolean))
  ) as string[];

  // Initial state defaults to first variant
  const [selectedLength, setSelectedLength] = useState<string | null>(
    lengths[0] || null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(
    colors[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Find active variant based on selections
  const currentVariant = variants.find((v) => {
    const matchLength = selectedLength ? v.length === selectedLength : true;
    const matchColor = selectedColor ? v.color === selectedColor : true;
    return matchLength && matchColor;
  }) || variants[0];

  const inStock = (currentVariant?.stock ?? 0) > 0;
  const maxAvailable = currentVariant?.stock ?? 0;

  const handleAddToCart = () => {
    if (!currentVariant || !inStock) return;

    const variantLabel = [currentVariant.length, currentVariant.color]
      .filter(Boolean)
      .join(" – ") || "Standard";

    addItem({
      variantId: currentVariant.id,
      productName,
      variantLabel,
      priceInCents: currentVariant.priceInCents,
      quantity,
      imageUrl: primaryImageUrl,
      slug: productSlug,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 3000);
  };

  return (
    <div className="card p-6 md:p-8 bg-surface space-y-6">
      {/* Price & Stock status */}
      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-border">
        <div>
          <span className="text-xs text-muted block uppercase tracking-wider mb-0.5">
            Prix unitaire TTC
          </span>
          <span className="font-heading text-3xl font-bold text-brown">
            {currentVariant ? formatPrice(currentVariant.priceInCents) : "—"}
          </span>
        </div>

        {/* Stock pill */}
        <div>
          {inStock ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              En stock ({maxAvailable} disp.)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose/20 text-rose-dark border border-rose/30">
              Rupture temporaire
            </span>
          )}
        </div>
      </div>

      {/* Length selector */}
      {lengths.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-brown">
              Longueur sélectionnée :
            </label>
            <span className="text-sm font-semibold text-gold">
              {selectedLength || "Standard"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {lengths.map((len) => {
              const active = selectedLength === len;
              // Check if variant with this length has stock
              const hasStock = variants.some(
                (v) => v.length === len && v.stock > 0
              );
              return (
                <button
                  key={len}
                  onClick={() => setSelectedLength(len)}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-all cursor-pointer ${
                    active
                      ? "bg-brown text-white border-brown shadow-sm"
                      : "bg-surface text-charcoal border-border hover:border-gold"
                  } ${!hasStock ? "opacity-60 line-through" : ""}`}
                >
                  {len}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color selector — viewable swatches */}
      {colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold uppercase tracking-wider text-brown">
              Teinte / Nuance :
            </label>
            <span className="flex items-center gap-2 text-sm font-semibold text-gold">
              {selectedColor && (
                <span
                  className="h-4 w-4 rounded-full border border-border/80 shadow-inner"
                  style={{ background: getColorSwatch(selectedColor).background }}
                  aria-hidden
                />
              )}
              {selectedColor || "Standard"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {colors.map((color) => {
              const active = selectedColor === color;
              const swatch = getColorSwatch(color);
              const hasStock = variants.some(
                (v) => v.color === color && v.stock > 0
              );

              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Teinte ${color}${hasStock ? "" : " — rupture"}`}
                  aria-pressed={active}
                  title={hasStock ? color : `${color} (rupture)`}
                  className={`group relative h-10 w-10 rounded-full border transition-all duration-200 cursor-pointer ${
                    active
                      ? "border-brown ring-2 ring-gold ring-offset-2 ring-offset-surface scale-105"
                      : "border-border/90 hover:border-gold hover:scale-105"
                  } ${hasStock ? "" : "opacity-50"}`}
                  style={{ background: swatch.background }}
                >
                  {active && (
                    <CheckIcon
                      className={`absolute inset-0 m-auto h-4 w-4 ${
                        swatch.isLight ? "text-brown" : "text-white"
                      }`}
                    />
                  )}
                  {!hasStock && (
                    <span
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background:
                          "linear-gradient(to top left, transparent calc(50% - 0.5px), #fefcf9 calc(50% - 0.5px), #fefcf9 calc(50% + 0.5px), transparent calc(50% + 0.5px))",
                      }}
                      aria-hidden
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & CTA */}
      <div className="pt-4 border-t border-border space-y-4">
        <div className="flex items-center gap-4">
          <label className="text-xs font-bold uppercase tracking-wider text-brown shrink-0">
            Quantité :
          </label>
          <div className="inline-flex items-center border border-border rounded-lg bg-surface overflow-hidden">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || !inStock}
              className="w-10 h-10 flex items-center justify-center text-charcoal hover:bg-beige disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer text-lg"
              aria-label="Diminuer la quantité"
            >
              −
            </button>
            <span className="w-12 text-center font-bold text-sm text-brown">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => Math.min(maxAvailable, q + 1))}
              disabled={quantity >= maxAvailable || !inStock}
              className="w-10 h-10 flex items-center justify-center text-charcoal hover:bg-beige disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer text-lg"
              aria-label="Augmenter la quantité"
            >
              +
            </button>
          </div>
          {currentVariant && (
            <span className="text-xs text-muted">
              Sous-total : {formatPrice(currentVariant.priceInCents * quantity)} TTC
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={!inStock}
          className={`w-full py-3.5 px-6 rounded-lg font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
            justAdded
              ? "bg-emerald-600 text-white"
              : inStock
              ? "btn-primary"
              : "bg-muted text-white/80 cursor-not-allowed opacity-60"
          }`}
        >
          {justAdded ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span>Ajouté au panier !</span>
            </>
          ) : inStock ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>Ajouter au panier</span>
            </>
          ) : (
            <span>Article indisponible</span>
          )}
        </button>

        {/* Notification pill after adding */}
        {justAdded && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800 animate-fadeIn">
            <span className="flex items-center gap-1.5 text-emerald-800">
              <CheckIcon className="w-3.5 h-3.5" />
              Produit ajouté avec succès.
            </span>
            <Link href="/panier" className="font-bold underline hover:text-emerald-950">
              Voir mon panier &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* Trust & Reassurance Badges */}
      <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-muted">
        <div className="flex items-center gap-2">
          <LockIcon className="w-4 h-4 text-gold shrink-0" />
          <span>Paiement sécurisé SSL & Stripe</span>
        </div>
        <div className="flex items-center gap-2">
          <PackageIcon className="w-4 h-4 text-gold shrink-0" />
          <span>Expédition en 24 à 48h</span>
        </div>
        <div className="flex items-center gap-2">
          <ReturnIcon className="w-4 h-4 text-gold shrink-0" />
          <span>14 jours pour changer d&apos;avis</span>
        </div>
      </div>
    </div>
  );
}
