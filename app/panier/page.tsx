import type { Metadata } from "next";
import Link from "next/link";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Mon Panier d'achat | Luxe Hair Paris",
  description:
    "Consultez les articles de votre panier, ajustez les quantités et préparez votre commande d'extensions de cheveux naturels.",
};

export default function CartPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="mb-6 text-xs text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-gold transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-charcoal font-medium" aria-current="page">
            Panier d&apos;achat
          </li>
        </ol>
      </nav>

      {/* Page Title */}
      <div className="pb-6 border-b border-border mb-8">
        <span className="text-xs font-semibold tracking-widest uppercase text-gold">
          Votre sélection
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown mt-1">
          Mon Panier
        </h1>
      </div>

      {/* Cart View (Client Component with localStorage sync) */}
      <CartView />
    </div>
  );
}
