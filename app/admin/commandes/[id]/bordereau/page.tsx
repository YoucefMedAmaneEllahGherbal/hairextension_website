import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { shopConfig } from "@/lib/shop-config";
import { formatDate } from "@/lib/utils";
import PrintButton from "./PrintButton";

export const metadata = {
  title: "Bordereau de livraison | Administration",
  robots: { index: false, follow: false },
};

export default async function DeliverySlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminSession();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const totalQuantity = order.items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="bg-white text-black min-h-screen p-8 max-w-4xl mx-auto font-sans print:p-0 print:max-w-none">
      {/* Top action bar (hidden when printed) */}
      <div className="flex items-center justify-between pb-6 mb-8 border-b border-gray-200 print:hidden">
        <div>
          <a
            href={`/admin/commandes/${order.id}`}
            className="text-xs text-gray-500 hover:underline"
          >
            &larr; Retour à la commande
          </a>
          <h1 className="text-xl font-bold mt-1">Bordereau de livraison / préparation</h1>
        </div>
        <PrintButton />
      </div>

      {/* Printable Sheet */}
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-300 pb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-wider uppercase text-gray-900">
              {shopConfig.name}
            </h2>
            <p className="text-xs text-gray-600 mt-1">{shopConfig.tagline}</p>
            <p className="text-xs text-gray-500 mt-1">
              {shopConfig.address.street}, {shopConfig.address.postalCode} {shopConfig.address.city}
              <br />
              SIRET : {shopConfig.siret} &bull; {shopConfig.contactEmail}
            </p>
          </div>

          <div className="text-right">
            <h3 className="text-xl font-bold text-gray-900 tracking-wide uppercase">
              Bordereau d&apos;expédition
            </h3>
            <p className="font-mono text-base font-bold text-gray-800 mt-1">
              {order.orderNumber}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Date : {formatDate(order.paidAt || order.createdAt)}
            </p>
          </div>
        </div>

        {/* Recipient / Shipping address box */}
        <div className="grid grid-cols-2 gap-8">
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 text-xs">
            <h4 className="font-bold text-gray-700 uppercase tracking-wider mb-2">
              Expéditeur
            </h4>
            <p className="font-semibold text-gray-900">{shopConfig.name}</p>
            <p className="text-gray-600 leading-relaxed mt-1">
              {shopConfig.address.street}
              <br />
              {shopConfig.address.postalCode} {shopConfig.address.city}
              <br />
              {shopConfig.address.country}
              <br />
              Tél : {shopConfig.supportPhone}
            </p>
          </div>

          <div className="p-4 border-2 border-gray-800 rounded-lg bg-white text-xs">
            <h4 className="font-bold text-gray-900 uppercase tracking-wider mb-2">
              Destinataire &bull; Adresse de livraison
            </h4>
            <p className="font-bold text-sm text-gray-900">
              {order.firstName} {order.lastName}
            </p>
            <p className="text-gray-800 leading-relaxed mt-1 text-sm">
              {order.address}
              {order.addressLine2 && <><br />{order.addressLine2}</>}
              <br />
              <strong>{order.postalCode} {order.city}</strong>
              <br />
              {order.country}
            </p>
            <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200">
              Tél : {order.phone} &bull; Email : {order.email}
            </p>
          </div>
        </div>

        {/* Customer note if any */}
        {order.note && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
            <span className="font-bold text-amber-900">Note du client pour la livraison :</span>
            <p className="text-amber-800 italic mt-0.5">&laquo; {order.note} &raquo;</p>
          </div>
        )}

        {/* Items Table */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700 mb-3">
            Contenu du colis ({totalQuantity} articles)
          </h4>
          <table className="w-full text-left text-xs border border-gray-200">
            <thead className="bg-gray-100 border-b border-gray-200 font-bold uppercase text-gray-700">
              <tr>
                <th className="py-2.5 px-4">Désignation</th>
                <th className="py-2.5 px-4">Variante / Caractéristiques</th>
                <th className="py-2.5 px-4 text-center">Quantité</th>
                <th className="py-2.5 px-4 text-center print:table-cell">Contrôle colis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4 font-semibold text-gray-900">
                    {item.productName}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {item.variantLabel}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-sm">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block w-4 h-4 border border-gray-400 rounded-sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signatures & preparation verification */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-300 text-xs">
          <div>
            <p className="text-gray-500">Mode d&apos;expédition :</p>
            <p className="font-bold text-gray-800">
              {order.carrier || "Colissimo Recommandé"}
            </p>
            {order.trackingNumber && (
              <p className="font-mono text-gray-700 mt-1">
                N° de suivi : {order.trackingNumber}
              </p>
            )}
          </div>
          <div className="border border-dashed border-gray-300 p-4 rounded text-center">
            <p className="text-gray-500 font-semibold mb-6">
              Visa préparateur / Emballeur :
            </p>
            <span className="text-[10px] text-gray-400">Date et signature</span>
          </div>
        </div>
      </div>
    </div>
  );
}
