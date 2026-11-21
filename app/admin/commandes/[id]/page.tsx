import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice, formatDate, formatDateTime } from "@/lib/utils";
import { OrderStatus } from "@prisma/client";
import OrderControls from "./OrderControls";
import OwnerNoteForm from "./OwnerNoteForm";

export const metadata = {
  title: "Détail de la commande | Administration",
  robots: { index: false, follow: false },
};

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case OrderStatus.PAYEE:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Payée</span>;
    case OrderStatus.EN_PREPARATION:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">En préparation</span>;
    case OrderStatus.EXPEDIEE:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Expédiée</span>;
    case OrderStatus.LIVREE:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Livrée</span>;
    case OrderStatus.EN_ATTENTE_PAIEMENT:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-stone-100 text-stone-700">En attente de paiement</span>;
    case OrderStatus.ANNULEE:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Annulée</span>;
    default:
      return <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-stone-100 text-stone-700">{status}</span>;
  }
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusHistory: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECE7DE] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7A726D] mb-1">
            <Link href="/admin/commandes" className="hover:underline">
              &larr; Retour aux commandes
            </Link>
            <span>/</span>
            <span>Commande {order.orderNumber}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#2C2623]">
              Commande {order.orderNumber}
            </h1>
            {getStatusBadge(order.status)}
            {order.needsAttention && (
              <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-red-500 text-white">
                Attention requise
              </span>
            )}
          </div>
          <p className="text-xs text-[#7A726D] mt-1">
            Créée le {formatDate(order.createdAt)} &bull; Payée le{" "}
            {order.paidAt ? formatDate(order.paidAt) : "Non enregistrée"}
          </p>
        </div>

        {/* Printable slip & PDF Receipt Buttons */}
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/commandes/${order.id}/bordereau`}
            target="_blank"
            className="btn bg-[#2C2623] hover:bg-[#3C3530] text-white text-xs px-3.5 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Imprimer le bordereau</span>
          </Link>

          <Link
            href={`/admin/commandes/${order.id}/recu`}
            target="_blank"
            className="btn bg-white hover:bg-[#FAF8F5] border border-[#ECE7DE] text-[#2C2623] text-xs px-3.5 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[#C5A265]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>Télécharger le reçu PDF</span>
          </Link>
        </div>
      </div>

      {/* Status Transition & Email Warnings */}
      <OrderControls
        orderId={order.id}
        orderNumber={order.orderNumber}
        currentStatus={order.status}
        needsAttention={order.needsAttention}
        emailsSentAt={order.emailsSentAt}
      />

      {/* Main Grid: Customer info & Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Order items & Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items Card */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#ECE7DE]">
              <h2 className="font-heading text-lg font-bold text-[#2C2623]">
                Articles commandés ({order.items.length})
              </h2>
            </div>
            <div className="divide-y divide-[#ECE7DE]">
              {order.items.map((item) => (
                <div key={item.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-sm text-[#2C2623]">
                      {item.productName}
                    </h3>
                    <p className="text-xs text-[#7A726D] mt-0.5">
                      {item.variantLabel}
                    </p>
                    <p className="text-xs text-[#574F49] mt-1">
                      {formatPrice(item.priceInCents)} &times; {item.quantity}
                    </p>
                  </div>
                  <div className="text-right font-semibold text-sm text-[#2C2623]">
                    {formatPrice(item.priceInCents * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="p-6 bg-[#FAF8F5] border-t border-[#ECE7DE] space-y-2 text-xs">
              <div className="flex justify-between text-[#574F49]">
                <span>Sous-total articles :</span>
                <span>{formatPrice(order.subtotalInCents)}</span>
              </div>
              <div className="flex justify-between text-[#574F49]">
                <span>Frais de livraison :</span>
                <span>
                  {order.shippingInCents === 0 ? "Offerte" : formatPrice(order.shippingInCents)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#2C2623] pt-2 border-t border-[#ECE7DE]">
                <span>Total réglé TTC :</span>
                <span className="text-[#C5A265]">{formatPrice(order.totalInCents)}</span>
              </div>
            </div>
          </div>

          {/* Owner internal note */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] p-6 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#2C2623] mb-3">
              Note interne (non visible par le client)
            </h2>
            <OwnerNoteForm orderId={order.id} initialNote={order.ownerNote} />
          </div>

          {/* Status History Timeline */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] p-6 shadow-sm">
            <h2 className="font-heading text-base font-bold text-[#2C2623] mb-4">
              Historique des statuts
            </h2>
            {order.statusHistory.length === 0 ? (
              <p className="text-xs text-[#7A726D]">
                Aucun changement d&apos;état enregistré.
              </p>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#ECE7DE]">
                {order.statusHistory.map((h) => (
                  <div key={h.id} className="relative text-xs">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#C5A265] ring-4 ring-white" />
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#2C2623]">{h.status}</span>
                      <span className="text-[#7A726D]">{formatDateTime(h.createdAt)}</span>
                    </div>
                    {h.note && (
                      <p className="text-[#574F49] mt-0.5">{h.note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Customer Details & Fulfillment */}
        <div className="space-y-6">
          {/* Customer Card */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] p-6 shadow-sm space-y-4">
            <h2 className="font-heading text-base font-bold text-[#2C2623] border-b border-[#ECE7DE] pb-3">
              Informations client
            </h2>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-[#7A726D] block">Nom & Prénom :</span>
                <span className="font-semibold text-[#2C2623]">
                  {order.firstName} {order.lastName}
                </span>
              </div>
              <div>
                <span className="text-[#7A726D] block">Email :</span>
                <a href={`mailto:${order.email}`} className="text-[#C5A265] hover:underline font-medium">
                  {order.email}
                </a>
              </div>
              <div>
                <span className="text-[#7A726D] block">Téléphone :</span>
                <a href={`tel:${order.phone}`} className="text-[#2C2623] hover:underline">
                  {order.phone}
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECE7DE] text-xs space-y-1">
              <span className="text-[#7A726D] block font-semibold mb-1">
                Adresse de livraison :
              </span>
              <p className="text-[#2C2623] leading-relaxed">
                {order.address}
                {order.addressLine2 && <><br />{order.addressLine2}</>}
                <br />
                {order.postalCode} {order.city}
                <br />
                {order.country}
              </p>
            </div>

            {order.note && (
              <div className="pt-3 border-t border-[#ECE7DE] text-xs">
                <span className="text-[#7A726D] block font-semibold mb-1">
                  Note du client :
                </span>
                <p className="text-[#574F49] italic bg-[#FAF8F5] p-3 rounded-lg border border-[#ECE7DE]">
                  &laquo; {order.note} &raquo;
                </p>
              </div>
            )}
          </div>

          {/* Fulfillment Card */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] p-6 shadow-sm space-y-3">
            <h2 className="font-heading text-base font-bold text-[#2C2623] border-b border-[#ECE7DE] pb-3">
              Suivi d&apos;expédition
            </h2>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-[#7A726D] block">Transporteur :</span>
                <span className="font-medium text-[#2C2623]">
                  {order.carrier || "Non renseigné"}
                </span>
              </div>
              <div>
                <span className="text-[#7A726D] block">Numéro de suivi :</span>
                <span className="font-mono font-bold text-[#2C2623]">
                  {order.trackingNumber || "Aucun"}
                </span>
              </div>
              <div>
                <span className="text-[#7A726D] block">Date d&apos;expédition :</span>
                <span className="text-[#574F49]">
                  {order.shippedAt ? formatDate(order.shippedAt) : "Non expédiée"}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Card */}
          <div className="card bg-white rounded-2xl border border-[#ECE7DE] p-6 shadow-sm space-y-3">
            <h2 className="font-heading text-base font-bold text-[#2C2623] border-b border-[#ECE7DE] pb-3">
              Paiement Stripe
            </h2>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-[#7A726D] block">ID PaymentIntent :</span>
                <span className="font-mono text-[11px] text-[#574F49] break-all">
                  {order.stripePaymentIntentId || "Non disponible"}
                </span>
              </div>
              <div>
                <span className="text-[#7A726D] block">Session Checkout :</span>
                <span className="font-mono text-[11px] text-[#574F49] break-all">
                  {order.stripeSessionId || "Non disponible"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
