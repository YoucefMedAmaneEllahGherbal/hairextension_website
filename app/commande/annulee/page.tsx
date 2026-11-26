import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cancelPendingOrder } from "@/lib/orders/markOrderPaid";
import { CardIcon } from "@/components/ui/ShopIcons";

export const metadata: Metadata = {
  title: "Paiement non finalisé | Luxe Hair Paris",
  description: "Votre commande n'a pas été débitée. Votre panier d'achat a été conservé.",
};

interface PageProps {
  searchParams: Promise<{ session_id?: string }>;
}

async function OrderCancelContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  if (sessionId) {
    try {
      const order = await prisma.order.findUnique({
        where: { stripeSessionId: sessionId },
        select: { id: true, status: true },
      });

      if (order && order.status === "EN_ATTENTE_PAIEMENT") {
        await cancelPendingOrder(order.id);
      }
    } catch (err: unknown) {
      console.warn(
        "[CANCEL PAGE ERROR]",
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  return (
    <div className="card bg-surface p-8 sm:p-12 shadow-sm border border-border">
      {/* Cancel Icon */}
      <div className="w-16 h-16 bg-beige rounded-full flex items-center justify-center mx-auto mb-6 text-brown">
        <CardIcon className="w-7 h-7" />
      </div>

      <span className="text-xs font-semibold tracking-widest uppercase text-muted">
        Paiement interrompu
      </span>
      <h1 className="font-heading text-2xl sm:text-3xl font-bold text-brown mt-1 mb-3">
        Votre commande n&apos;a pas été finalisée
      </h1>

      <p className="text-sm text-charcoal max-w-md mx-auto mb-6 leading-relaxed">
        Le processus de règlement a été annulé ou interrompu. Rassurez-vous, aucun montant n&apos;a été prélevé sur votre compte et vos articles restent dans votre panier.
      </p>

      <div className="p-4 bg-beige/40 rounded-xl text-xs text-muted max-w-md mx-auto mb-8 border border-border/60">
        Besoin d&apos;aide ou d&apos;un renseignement sur un produit ? Notre équipe reste à votre écoute par email à <strong className="text-brown">contact@luxe-hair.fr</strong>.
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/panier" className="btn-primary text-sm px-6 py-3">
          Retourner à mon panier &rarr;
        </Link>
        <Link href="/produits" className="btn-outline text-sm px-6 py-3">
          Poursuivre ma visite
        </Link>
      </div>
    </div>
  );
}

export default function OrderCancelPage({ searchParams }: PageProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
      <Suspense fallback={<div className="h-48 bg-beige/30 rounded-xl animate-pulse" />}>
        <OrderCancelContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
