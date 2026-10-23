"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { useCartStore, type CartItem } from "@/lib/cart-store";

interface CartItemRowProps {
  item: CartItem;
}

export default function CartItemRow({ item }: CartItemRowProps) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const lineTotal = item.priceInCents * item.quantity;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-5 border-b border-border/80 group">
      {/* Product Image & Title */}
      <div className="flex items-center gap-4 flex-1">
        <Link
          href={`/produits/${item.slug}`}
          className="relative w-20 h-24 rounded-lg overflow-hidden bg-beige shrink-0 border border-border"
        >
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.productName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="80px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-muted">
              Image
            </div>
          )}
        </Link>

        <div>
          <Link
            href={`/produits/${item.slug}`}
            className="font-heading text-base font-bold text-brown hover:text-gold transition-colors line-clamp-2"
          >
            {item.productName}
          </Link>
          <p className="text-xs text-muted mt-1">
            {item.variantLabel}
          </p>
          <p className="text-xs font-semibold text-gold mt-1 sm:hidden">
            {formatPrice(item.priceInCents)} l&apos;unité
          </p>
        </div>
      </div>

      {/* Quantity & Pricing Controls */}
      <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6">
        {/* Quantity Controls */}
        <div className="flex items-center border border-border rounded-lg bg-surface overflow-hidden">
          <button
            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
            className="w-8 h-8 flex items-center justify-center text-charcoal hover:bg-beige transition-colors cursor-pointer text-sm font-bold"
            aria-label="Diminuer la quantité"
          >
            −
          </button>
          <span className="w-10 text-center font-bold text-xs text-brown">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
            className="w-8 h-8 flex items-center justify-center text-charcoal hover:bg-beige transition-colors cursor-pointer text-sm font-bold"
            aria-label="Augmenter la quantité"
          >
            +
          </button>
        </div>

        {/* Total for this line */}
        <div className="text-right sm:w-28">
          <span className="font-bold text-base text-brown block">
            {formatPrice(lineTotal)}
          </span>
          <span className="text-[0.7rem] text-muted hidden sm:block">
            {formatPrice(item.priceInCents)} / unité
          </span>
        </div>

        {/* Remove button */}
        <button
          onClick={() => removeItem(item.variantId)}
          className="text-muted hover:text-rose-dark transition-colors p-2 rounded-md hover:bg-beige/60 cursor-pointer"
          aria-label={`Supprimer ${item.productName} du panier`}
          title="Supprimer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
