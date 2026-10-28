import type { Metadata } from "next";
import Link from "next/link";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Finalisation de commande | Luxe Hair Paris",
  description:
    "Complétez vos informations de livraison et réglez votre commande en toute sécurité par carte bancaire via Stripe.",
};

export default function CheckoutPage() {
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
          <li>
            <Link href="/panier" className="hover:text-gold transition-colors">
              Panier
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-charcoal font-medium" aria-current="page">
            Finalisation de commande
          </li>
        </ol>
      </nav>

      {/* Page Title */}
      <div className="pb-6 border-b border-border mb-8">
        <span className="text-xs font-semibold tracking-widest uppercase text-gold">
          Étape finale
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown mt-1">
          Paiement & Livraison
        </h1>
      </div>

      {/* Checkout Form & Order Summary */}
      <CheckoutForm />
    </div>
  );
}
