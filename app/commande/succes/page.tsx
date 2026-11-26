import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { formatPrice, formatDateTime } from "@/lib/utils";
import ClearCartOnSuccess from "@/components/checkout/ClearCartOnSuccess";
import OrderStatusPoller from "@/components/checkout/OrderStatusPoller";
import { markOrderPaid } from "@/lib/orders/markOrderPaid";
import { CheckIcon } from "@/components/ui/ShopIcons";

export const metadata: Metadata = {
  title: "Commande confirmée | Luxe Hair Paris",
  description: "Merci pour votre commande. Découvrez le récapitulatif de votre achat.",
};

interface PageProps {
  searchParams: Promise<{ session_id?: string }>;
}

function SuccessSkeleton() {
  return (
    <div className="card bg-surface p-12 text-center max-w-2xl mx-auto animate-pulse">
      <div className="w-16 h-16 bg-beige rounded-full mx-auto mb-4" />
      <div className="h-6 bg-beige w-48 mx-auto mb-3 rounded" />
      <div className="h-4 bg-beige w-72 mx-auto rounded" />
    </div>
  );
}

async function OrderSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  let order = sessionId
    ? await prisma.order.findUnique({
        where: { stripeSessionId: sessionId },
        include: { items: true },
      })
    : null;

  // Server-side reconciliation: if order is still pending, verify with Stripe API directly
  if (order && order.status === "EN_ATTENTE_PAIEMENT" && sessionId) {
    try {
      const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
      if (
        stripeSession.payment_status === "paid" &&
        stripeSession.metadata?.orderId === order.id
      ) {
        const paymentIntentId =
          typeof stripeSession.payment_intent === "string"
            ? stripeSession.payment_intent
            : null;

        const confirmed = await markOrderPaid({
          orderId: order.id,
          paymentIntentId,
        });

        if (confirmed) {
          order = confirmed;
        }
      }
    } catch (err: unknown) {
      console.warn(
        "[SUCCESS PAGE RECONCILIATION]",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  const isPaid = order?.status === "PAYEE";

  return (
    <div className="card bg-surface p-6 sm:p-10 text-center border-t-4 border-t-emerald-600 shadow-lg">
      {/* Clear the client Zustand cart on successful page load */}
      <ClearCartOnSuccess />

      {/* Auto-revalidation poller if still pending settlement (max ~30s) */}
      {order && <OrderStatusPoller currentStatus={order.status} />}

      {/* Success Icon */}
      <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
        <CheckIcon className="w-9 h-9" />
      </div>

      <span className="text-xs font-semibold tracking-widest uppercase text-gold">
        {isPaid ? "Paiement validé" : "Commande enregistrée"}
      </span>
      <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown mt-1 mb-3">
        Merci pour votre confiance !
      </h1>

      {order ? (
        <>
          <p className="text-sm text-charcoal max-w-lg mx-auto mb-6 leading-relaxed">
            Votre commande <span className="font-mono font-bold text-brown">{order.orderNumber}</span> a bien été prise en compte.
            Un email récapitulatif avec votre reçu PDF a été transmis à <strong className="text-brown">{order.email}</strong>.
          </p>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-8 border ${
              isPaid
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isPaid ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
              }`}
            ></span>
            {isPaid
              ? "Paiement validé par Stripe"
              : "Paiement en cours de confirmation"}
          </div>

          {/* Order Details */}
          <div className="text-left bg-beige/30 rounded-2xl p-6 sm:p-8 border border-border/80 space-y-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border/60 gap-2">
              <div>
                <span className="text-xs text-muted block">Numéro de commande</span>
                <span className="font-mono text-base font-bold text-brown">
                  {order.orderNumber}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="text-xs text-muted block">Date</span>
                <span className="text-xs font-medium text-charcoal">
                  {formatDateTime(order.createdAt)}
                </span>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-brown uppercase tracking-wider">
                Articles commandés
              </h3>
              <div className="divide-y divide-border/60">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-charcoal">{item.productName}</p>
                      <p className="text-muted text-[0.7rem]">{item.variantLabel} &times; {item.quantity}</p>
                    </div>
                    <span className="font-bold text-brown">
                      {formatPrice(item.priceInCents * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Totals */}
            <div className="pt-4 border-t border-border/60 space-y-1.5 text-xs text-charcoal">
              <div className="flex justify-between">
                <span>Sous-total</span>
                <span className="font-semibold">{formatPrice(order.subtotalInCents)}</span>
              </div>
              <div className="flex justify-between">
                <span>Livraison (Colissimo suivi)</span>
                <span className="font-semibold">
                  {order.shippingInCents === 0 ? "Offerte" : formatPrice(order.shippingInCents)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-brown pt-2 border-t border-border/60">
                <span>Total réglé TTC</span>
                <span className="text-gold text-base">{formatPrice(order.totalInCents)}</span>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="pt-4 border-t border-border/60 text-xs text-charcoal">
              <h3 className="font-bold text-brown uppercase tracking-wider mb-2">
                Adresse de livraison
              </h3>
              <p className="font-medium">{order.firstName} {order.lastName}</p>
              <p>{order.address}</p>
              {order.addressLine2 && <p>{order.addressLine2}</p>}
              <p>{order.postalCode} {order.city}, {order.country}</p>
              <p className="text-muted mt-1">Tél. : {order.phone}</p>
            </div>
          </div>
        </>
      ) : (
        <div className="max-w-md mx-auto mb-8 p-6 bg-beige/40 rounded-xl text-xs text-charcoal leading-relaxed">
          <p className="mb-2">
            Votre transaction a été enregistrée avec succès. Si les informations détaillées n&apos;apparaissent pas immédiatement, votre commande est en cours de synchronisation par nos serveurs.
          </p>
          <p className="text-muted">
            Un e-mail de confirmation avec votre reçu officiel vous a été adressé.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/produits" className="btn-primary text-sm px-8 py-3">
          Continuer mes achats &rarr;
        </Link>
        <Link href="/" className="btn-outline text-sm px-6 py-3">
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({ searchParams }: PageProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <Suspense fallback={<SuccessSkeleton />}>
        <OrderSuccessContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
