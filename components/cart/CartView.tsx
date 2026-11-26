"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cart-store";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";
import { BagIcon, TruckIcon } from "@/components/ui/ShopIcons";

// Subscribe to Zustand store for client rendering with hydration safety
function subscribe(callback: () => void) {
  return useCartStore.subscribe(callback);
}

function getSnapshot() {
  return useCartStore.getState();
}

function getServerSnapshot() {
  return { items: [] as ReturnType<typeof getSnapshot>["items"] };
}

export default function CartView() {
  // Safe hydration subscription
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const clearCart = useCartStore((s) => s.clearCart);

  const items = state.items;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="card p-12 md:p-16 text-center max-w-2xl mx-auto my-12 bg-surface">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-beige flex items-center justify-center text-gold-dark">
          <BagIcon className="w-8 h-8" />
        </div>
        <h2 className="font-heading text-2xl md:text-3xl font-bold text-brown mb-3">
          Votre panier est vide
        </h2>
        <p className="text-sm text-muted max-w-md mx-auto mb-8 leading-relaxed">
          Vous n&apos;avez pas encore ajouté d&apos;extensions ou de perruques à votre sélection. Parcourez notre catalogue pour sublimer votre chevelure.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/produits" className="btn-primary text-sm px-6">
            Découvrir le catalogue &rarr;
          </Link>
          <Link href="/produits?categorie=clip-in" className="btn-outline text-sm px-6">
            Extensions Clip-in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Left: Items list */}
      <div className="lg:col-span-8 card p-6 md:p-8 bg-surface">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <h2 className="font-heading text-xl font-bold text-brown">
            Articles sélectionnés ({count})
          </h2>
          <button
            onClick={() => {
              if (window.confirm("Voulez-vous vraiment vider votre panier ?")) {
                clearCart();
              }
            }}
            className="text-xs text-muted hover:text-rose-dark underline transition-colors cursor-pointer"
          >
            Vider le panier
          </button>
        </div>

        <div className="divide-y divide-border/60">
          {items.map((item) => (
            <CartItemRow key={item.variantId} item={item} />
          ))}
        </div>

        <div className="pt-6 mt-4 flex items-center justify-between text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <TruckIcon className="w-4 h-4 text-gold shrink-0" />
            Expédié sous 24 à 48 heures ouvrées
          </span>
          <Link href="/produits" className="text-gold hover:text-gold-dark font-semibold transition-colors">
            &larr; Continuer mes achats
          </Link>
        </div>
      </div>

      {/* Right: Summary */}
      <div className="lg:col-span-4">
        <CartSummary />
      </div>
    </div>
  );
}
