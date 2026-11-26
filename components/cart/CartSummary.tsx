"use client";

import Link from "next/link";
import {
  formatPrice,
  getShippingCostInCents,
  FREE_SHIPPING_THRESHOLD_CENTS,
} from "@/lib/utils";
import { useCartStore } from "@/lib/cart-store";
import { CheckIcon, LockIcon, PackageIcon, ShieldCheckIcon } from "@/components/ui/ShopIcons";

export default function CartSummary() {
  const subtotalInCents = useCartStore((s) => s.subtotalInCents());
  const shippingInCents = getShippingCostInCents(subtotalInCents);
  const totalInCents = subtotalInCents + shippingInCents;

  const isFreeShipping = shippingInCents === 0 && subtotalInCents > 0;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalInCents
  );
  const progressPercent = Math.min(
    100,
    Math.round((subtotalInCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  return (
    <div className="card p-6 md:p-8 bg-surface space-y-6 sticky top-28">
      <h2 className="font-heading text-xl font-bold text-brown pb-3 border-b border-border">
        Récapitulatif de la commande
      </h2>

      {/* Free Shipping Progress */}
      <div className="p-4 bg-beige/40 rounded-xl border border-border/80 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-brown">
          <span>
            {isFreeShipping ? (
              <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                Félicitations ! Vous bénéficiez de la livraison offerte
              </span>
            ) : (
              <span>
                Plus que{" "}
                <strong className="text-gold">{formatPrice(remainingForFreeShipping)}</strong>{" "}
                pour la livraison offerte
              </span>
            )}
          </span>
          <span className="text-muted">{progressPercent} %</span>
        </div>
        <div className="w-full h-2 bg-beige rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              isFreeShipping ? "bg-emerald-500" : "bg-gold"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-charcoal">
          <span>Sous-total articles</span>
          <span className="font-semibold">{formatPrice(subtotalInCents)}</span>
        </div>

        <div className="flex items-center justify-between text-charcoal">
          <span>Frais de livraison estimés</span>
          <span className="font-semibold">
            {isFreeShipping ? (
              <span className="text-emerald-700 font-bold">Offerte</span>
            ) : (
              formatPrice(shippingInCents)
            )}
          </span>
        </div>

        <div className="pt-3 border-t border-border flex items-baseline justify-between">
          <div>
            <span className="font-heading text-lg font-bold text-brown block">
              Total TTC
            </span>
            <span className="text-[0.7rem] text-muted">TVA incluse</span>
          </div>
          <span className="font-heading text-2xl font-bold text-gold">
            {formatPrice(totalInCents)}
          </span>
        </div>
      </div>

      {/* Checkout Button */}
      <div className="space-y-3 pt-2">
        <Link
          href="/commande"
          className="btn-primary w-full py-3.5 text-base shadow-md font-semibold text-center"
        >
          Passer la commande &rarr;
        </Link>
        <Link
          href="/produits"
          className="block text-center text-xs text-muted hover:text-gold transition-colors underline"
        >
          Continuer mes achats
        </Link>
      </div>

      {/* Reassurance */}
      <div className="pt-4 border-t border-border space-y-2.5 text-xs text-muted">
        <div className="flex items-center gap-2">
          <LockIcon className="w-4 h-4 text-gold shrink-0" />
          <span>Paiement sécurisé crypté SSL via Stripe</span>
        </div>
        <div className="flex items-center gap-2">
          <PackageIcon className="w-4 h-4 text-gold shrink-0" />
          <span>Colissimo suivi remis contre signature</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-gold shrink-0" />
          <span>Garantie 100 % satisfait ou remboursé sous 14 jours</span>
        </div>
      </div>
    </div>
  );
}
