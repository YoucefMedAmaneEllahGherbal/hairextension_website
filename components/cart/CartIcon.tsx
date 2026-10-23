"use client";

import Link from "next/link";
import { useCartStore } from "@/lib/cart-store";

export default function CartIcon() {
  const itemCount = useCartStore((s) => s.totalItems());

  return (
    <Link
      href="/panier"
      className="relative p-2 rounded-lg text-charcoal hover:bg-beige transition-colors group"
      aria-label={
        itemCount > 0
          ? `Panier – ${itemCount} article${itemCount > 1 ? "s" : ""}`
          : "Panier vide"
      }
    >
      {/* Shopping bag icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 group-hover:text-gold transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>

      {/* Counter badge */}
      {itemCount > 0 && (
        <span
          className="absolute -top-1 -right-1 min-w-[1.2rem] h-[1.2rem] bg-gold text-white text-[0.6rem] font-bold rounded-full flex items-center justify-center leading-none px-1"
          aria-hidden
        >
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
}
