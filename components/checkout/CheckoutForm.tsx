"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCartStore } from "@/lib/cart-store";
import {
  checkoutFormSchema,
  CheckoutFormData,
} from "@/lib/validations/checkout";
import { formatPrice } from "@/lib/utils";
import { calculateShippingInCents } from "@/lib/shipping";
import {
  HairStrandIcon,
  LockIcon,
  PackageIcon,
  ReturnIcon,
} from "@/components/ui/ShopIcons";

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default function CheckoutForm() {
  const router = useRouter();
  const isClient = useIsClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const items = useCartStore((s) => s.items);
  const subtotalInCents = useCartStore((s) => s.subtotalInCents());
  const shippingInCents = calculateShippingInCents(subtotalInCents);
  const totalInCents = subtotalInCents + shippingInCents;
  const isFreeShipping = shippingInCents === 0 && subtotalInCents > 0;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      addressLine2: "",
      postalCode: "",
      city: "",
      country: "France",
      note: "",
      acceptCGV: false,
    },
  });

  // Redirect to /panier if cart is empty after hydration
  useEffect(() => {
    if (isClient && items.length === 0) {
      router.replace("/panier");
    }
  }, [isClient, items.length, router]);

  if (!isClient) {
    return (
      <div className="max-w-6xl mx-auto py-16 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        <p className="mt-4 text-sm text-muted">Chargement de votre commande...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return null; // Will redirect via useEffect
  }

  const onSubmit = async (formData: CheckoutFormData) => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      setServerError(null);

      const payload = {
        ...formData,
        items: items.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        })),
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Une erreur est survenue lors de la commande.");
      }

      if (data.url) {
        window.location.assign(data.url);
      } else {
        throw new Error("L'URL de paiement Stripe est introuvable.");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setServerError(message || "Impossible de contacter le serveur.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left Column: Form */}
      <div className="lg:col-span-7 bg-surface card p-6 sm:p-8">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-brown pb-4 border-b border-border mb-6">
          Coordonnées de livraison
        </h2>

        {serverError && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-rose/40 border border-rose-dark/40 text-rose-dark text-sm"
          >
            <strong>Erreur :</strong> {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-xs font-semibold text-charcoal mb-1">
                Prénom <span className="text-rose-dark">*</span>
              </label>
              <input
                id="firstName"
                type="text"
                autoComplete="given-name"
                disabled={isSubmitting}
                {...register("firstName")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.firstName ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="Sophie"
              />
              {errors.firstName && (
                <p className="mt-1 text-xs text-rose-dark">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-xs font-semibold text-charcoal mb-1">
                Nom <span className="text-rose-dark">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                autoComplete="family-name"
                disabled={isSubmitting}
                {...register("lastName")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.lastName ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="Dupont"
              />
              {errors.lastName && (
                <p className="mt-1 text-xs text-rose-dark">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          {/* Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-charcoal mb-1">
                Adresse email <span className="text-rose-dark">*</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                disabled={isSubmitting}
                {...register("email")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.email ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="sophie.dupont@example.fr"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-dark">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-charcoal mb-1">
                Téléphone mobile <span className="text-rose-dark">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                disabled={isSubmitting}
                {...register("phone")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.phone ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="06 12 34 56 78"
              />
              <span className="text-[0.7rem] text-muted block mt-0.5">
                Nécessaire pour le suivi Colissimo par SMS
              </span>
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-dark">{errors.phone.message}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block text-xs font-semibold text-charcoal mb-1">
              Adresse postale <span className="text-rose-dark">*</span>
            </label>
            <input
              id="address"
              type="text"
              autoComplete="street-address"
              disabled={isSubmitting}
              {...register("address")}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                errors.address ? "border-rose-dark bg-rose/10" : "border-border bg-white"
              }`}
              placeholder="12 rue de la Paix"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-rose-dark">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="addressLine2" className="block text-xs font-semibold text-charcoal mb-1">
              Complément d&apos;adresse <span className="text-muted font-normal">(facultatif)</span>
            </label>
            <input
              id="addressLine2"
              type="text"
              autoComplete="address-line2"
              disabled={isSubmitting}
              {...register("addressLine2")}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50"
              placeholder="Bâtiment B, Appartement 42, Interphone Dupont"
            />
          </div>

          {/* Postal code & City & Country */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label htmlFor="postalCode" className="block text-xs font-semibold text-charcoal mb-1">
                Code postal <span className="text-rose-dark">*</span>
              </label>
              <input
                id="postalCode"
                type="text"
                maxLength={5}
                autoComplete="postal-code"
                disabled={isSubmitting}
                {...register("postalCode")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.postalCode ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="75001"
              />
              {errors.postalCode && (
                <p className="mt-1 text-xs text-rose-dark">{errors.postalCode.message}</p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="city" className="block text-xs font-semibold text-charcoal mb-1">
                Ville <span className="text-rose-dark">*</span>
              </label>
              <input
                id="city"
                type="text"
                autoComplete="address-level2"
                disabled={isSubmitting}
                {...register("city")}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 ${
                  errors.city ? "border-rose-dark bg-rose/10" : "border-border bg-white"
                }`}
                placeholder="Paris"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-rose-dark">{errors.city.message}</p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="country" className="block text-xs font-semibold text-charcoal mb-1">
                Pays
              </label>
              <input
                id="country"
                type="text"
                value="France"
                readOnly
                disabled
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-beige/40 text-sm text-charcoal cursor-not-allowed"
              />
            </div>
          </div>

          {/* Optional order note */}
          <div>
            <label htmlFor="note" className="block text-xs font-semibold text-charcoal mb-1">
              Instructions de livraison / Note <span className="text-muted font-normal">(facultatif)</span>
            </label>
            <textarea
              id="note"
              rows={3}
              disabled={isSubmitting}
              {...register("note")}
              className="w-full px-4 py-2 rounded-lg border border-border bg-white text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50"
              placeholder="Code porte, étage, consigne particulière pour le livreur..."
            />
          </div>

          {/* CGV Checkbox */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-start gap-3">
              <input
                id="acceptCGV"
                type="checkbox"
                disabled={isSubmitting}
                {...register("acceptCGV")}
                className="mt-1 h-4 w-4 rounded border-border text-gold focus:ring-gold/50 cursor-pointer"
              />
              <label htmlFor="acceptCGV" className="text-xs text-charcoal leading-relaxed cursor-pointer">
                J&apos;ai lu et j&apos;accepte sans réserve les{" "}
                <Link
                  href="/cgv"
                  target="_blank"
                  className="text-gold font-semibold underline hover:text-gold-dark transition-colors"
                >
                  Conditions Générales de Vente (CGV)
                </Link>{" "}
                et reconnais mon obligation de paiement. <span className="text-rose-dark">*</span>
              </label>
            </div>
            {errors.acceptCGV && (
              <p className="mt-2 text-xs text-rose-dark pl-7">{errors.acceptCGV.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-4 text-base font-semibold shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Redirection vers Stripe...</span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-2">
                    <LockIcon className="w-4 h-4 shrink-0" />
                    Payer {formatPrice(totalInCents)} TTC
                  </span>
                  <span className="text-xs font-normal opacity-90">&rarr;</span>
                </>
              )}
            </button>
            <p className="text-center text-[0.7rem] text-muted mt-2">
              Paiement 100 % sécurisé par carte bancaire via Stripe. Aucune coordonnée bancaire n&apos;est stockée sur nos serveurs.
            </p>
          </div>
        </form>
      </div>

      {/* Right Column: Order Summary */}
      <div className="lg:col-span-5 bg-surface card p-6 sm:p-8 space-y-6 sticky top-28">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <h2 className="font-heading text-xl font-bold text-brown">
            Votre commande ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <Link
            href="/panier"
            className="text-xs text-gold hover:text-gold-dark underline font-medium transition-colors"
          >
            Modifier
          </Link>
        </div>

        {/* Item List */}
        <div className="divide-y divide-border/60 max-h-80 overflow-y-auto pr-1">
          {items.map((item) => (
            <div key={item.variantId} className="py-3 flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg bg-beige/40 overflow-hidden relative shrink-0 border border-border/60">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted">
                    <HairStrandIcon className="w-5 h-5" />
                  </div>
                )}
                <span className="absolute -top-1 -right-1 bg-brown text-white text-[0.65rem] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-semibold text-brown truncate">
                  {item.productName}
                </h3>
                <p className="text-[0.7rem] text-muted truncate">
                  {item.variantLabel}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-charcoal">
                  {formatPrice(item.priceInCents * item.quantity)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Financial Summary */}
        <div className="pt-4 border-t border-border space-y-2.5 text-sm">
          <div className="flex items-center justify-between text-charcoal text-xs">
            <span>Sous-total articles</span>
            <span className="font-semibold">{formatPrice(subtotalInCents)}</span>
          </div>

          <div className="flex items-center justify-between text-charcoal text-xs">
            <span>Frais de livraison (Colissimo)</span>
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

        {/* Reassurance Badges */}
        <div className="pt-4 border-t border-border space-y-2 text-xs text-muted">
          <div className="flex items-center gap-2">
            <LockIcon className="w-4 h-4 text-gold shrink-0" />
            <span>Protocole 3D-Secure & cryptage TLS 256 bits</span>
          </div>
          <div className="flex items-center gap-2">
            <PackageIcon className="w-4 h-4 text-gold shrink-0" />
            <span>Expédition soignée depuis nos ateliers en France</span>
          </div>
          <div className="flex items-center gap-2">
            <ReturnIcon className="w-4 h-4 text-gold shrink-0" />
            <span>14 jours pour changer d&apos;avis après réception</span>
          </div>
        </div>
      </div>
    </div>
  );
}
