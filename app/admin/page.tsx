import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice, formatDate } from "@/lib/utils";
import { OrderStatus } from "@prisma/client";

export const metadata = {
  title: "Tableau de bord | Administration",
  robots: { index: false, follow: false },
};

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case OrderStatus.PAYEE:
      return <span className="badge bg-blue-100 text-blue-800 border-blue-200">Payée</span>;
    case OrderStatus.EN_PREPARATION:
      return <span className="badge bg-amber-100 text-amber-800 border-amber-200">En préparation</span>;
    case OrderStatus.EXPEDIEE:
      return <span className="badge bg-purple-100 text-purple-800 border-purple-200">Expédiée</span>;
    case OrderStatus.LIVREE:
      return <span className="badge bg-emerald-100 text-emerald-800 border-emerald-200">Livrée</span>;
    case OrderStatus.EN_ATTENTE_PAIEMENT:
      return <span className="badge bg-stone-100 text-stone-700 border-stone-200">En attente</span>;
    case OrderStatus.ANNULEE:
      return <span className="badge bg-red-100 text-red-800 border-red-200">Annulée</span>;
    default:
      return <span className="badge bg-stone-100 text-stone-700">{status}</span>;
  }
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  await requireAdminSession();
  const { msg } = await searchParams;

  // 1. Compute start of current calendar month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // 2. Fetch Dashboard metrics in parallel
  const [
    ordersToPrepareCount,
    needsAttentionCount,
    monthlyOrders,
    lowStockVariants,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count({
      where: {
        status: { in: [OrderStatus.PAYEE, OrderStatus.EN_PREPARATION] },
      },
    }),
    prisma.order.count({
      where: { needsAttention: true },
    }),
    prisma.order.findMany({
      where: {
        status: { notIn: [OrderStatus.EN_ATTENTE_PAIEMENT, OrderStatus.ANNULEE] },
        paidAt: { gte: startOfMonth },
      },
      select: { totalInCents: true },
    }),
    prisma.productVariant.findMany({
      where: {
        stock: { lte: 3 },
        active: true,
        product: { active: true, archived: false },
      },
      include: {
        product: { select: { name: true, slug: true } },
      },
      take: 8,
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
  ]);

  const revenueThisMonthCents = monthlyOrders.reduce(
    (acc, o) => acc + o.totalInCents,
    0
  );

  return (
    <div className="space-y-8">
      {msg === "mot_de_passe_modifie" && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl flex items-center gap-2 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>Votre mot de passe a été mis à jour avec succès.</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#ECE7DE] pb-5">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#2C2623]">
            Tableau de bord
          </h1>
          <p className="text-sm text-[#7A726D] mt-1">
            Aperçu des commandes, de l&apos;activité et de l&apos;état des stocks.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/commandes"
            className="btn bg-[#2C2623] hover:bg-[#3C3530] text-white text-xs px-4 py-2.5 rounded-lg font-medium transition-colors"
          >
            Gérer les commandes
          </Link>
          <Link
            href="/admin/produits/nouveau"
            className="btn bg-[#C5A265] hover:bg-[#B38F52] text-[#1C1917] text-xs px-4 py-2.5 rounded-lg font-semibold transition-colors"
          >
            + Nouveau produit
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Orders to prepare */}
        <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#7A726D] uppercase tracking-wider">
              À préparer
            </p>
            <p className="text-3xl font-bold text-[#2C2623] mt-2">
              {ordersToPrepareCount}
            </p>
            <Link
              href="/admin/commandes?status=PAYEE"
              className="text-xs text-[#C5A265] hover:underline font-medium mt-2 inline-block"
            >
              Voir les commandes &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </div>
        </div>

        {/* Card 2: Needs attention */}
        <div className={`card p-6 rounded-2xl border shadow-sm flex items-center justify-between ${needsAttentionCount > 0 ? "bg-red-50/50 border-red-200" : "bg-white border-[#ECE7DE]"}`}>
          <div>
            <p className="text-xs font-semibold text-[#7A726D] uppercase tracking-wider">
              Attention requise
            </p>
            <p className={`text-3xl font-bold mt-2 ${needsAttentionCount > 0 ? "text-red-600" : "text-[#2C2623]"}`}>
              {needsAttentionCount}
            </p>
            <Link
              href="/admin/commandes?attention=true"
              className="text-xs text-red-600 hover:underline font-medium mt-2 inline-block"
            >
              Commandes avec alerte &rarr;
            </Link>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${needsAttentionCount > 0 ? "bg-red-100 text-red-600" : "bg-stone-100 text-stone-500"}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        {/* Card 3: Revenue this month */}
        <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#7A726D] uppercase tracking-wider">
              CA du mois
            </p>
            <p className="text-2xl font-bold text-[#2C2623] mt-2">
              {formatPrice(revenueThisMonthCents)}
            </p>
            <p className="text-[11px] text-[#7A726D] mt-2">
              Depuis le 1er du mois
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Card 4: Low stock variants */}
        <div className="card bg-white p-6 rounded-2xl border border-[#ECE7DE] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#7A726D] uppercase tracking-wider">
              Stocks critiques (&le; 3)
            </p>
            <p className={`text-3xl font-bold mt-2 ${lowStockVariants.length > 0 ? "text-amber-600" : "text-[#2C2623]"}`}>
              {lowStockVariants.length}
            </p>
            <Link
              href="/admin/produits"
              className="text-xs text-[#C5A265] hover:underline font-medium mt-2 inline-block"
            >
              Gérer les stocks &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
          </div>
        </div>
      </div>

      {/* Two columns: Recent Orders & Low Stock Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent orders table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#ECE7DE] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#ECE7DE] flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#2C2623]">
              Commandes récentes
            </h2>
            <Link
              href="/admin/commandes"
              className="text-xs text-[#C5A265] hover:underline font-medium"
            >
              Toutes les commandes &rarr;
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7A726D]">
              Aucune commande pour le moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF8F5] text-xs font-semibold uppercase text-[#7A726D] border-b border-[#ECE7DE]">
                  <tr>
                    <th className="py-3 px-4">Commande</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DE]">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={`hover:bg-[#FAF8F5] transition-colors ${
                        order.needsAttention ? "bg-red-50/30" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-xs text-[#2C2623]">
                        {order.orderNumber}
                        {order.needsAttention && (
                          <span className="ml-1.5 inline-block w-2 h-2 rounded-full bg-red-500" title="Alerte attention" />
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#7A726D]">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-xs text-[#2C2623]">
                        {order.firstName} {order.lastName}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-xs text-[#2C2623]">
                        {formatPrice(order.totalInCents)}
                      </td>
                      <td className="py-3.5 px-4">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/commandes/${order.id}`}
                          className="text-xs text-[#C5A265] hover:text-[#9E824C] font-semibold"
                        >
                          Détails &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-[#ECE7DE] shadow-sm p-6">
          <h2 className="font-heading text-lg font-bold text-[#2C2623] mb-4 flex items-center justify-between">
            <span>Alertes Stock</span>
            <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
              {lowStockVariants.length}
            </span>
          </h2>

          {lowStockVariants.length === 0 ? (
            <p className="text-xs text-[#7A726D] py-4">
              Tous les stocks sont à des niveaux satisfaisants.
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockVariants.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-lg border border-[#ECE7DE] bg-[#FAF8F5] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#2C2623] truncate">
                      {v.product.name}
                    </p>
                    <p className="text-[#7A726D] truncate mt-0.5">
                      {[v.length, v.color].filter(Boolean).join(" &bull; ") || "Variante standard"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        v.stock === 0
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {v.stock === 0 ? "Rupture" : `${v.stock} restant`}
                    </span>
                  </div>
                </div>
              ))}
              <div className="pt-2">
                <Link
                  href="/admin/produits"
                  className="text-xs text-[#C5A265] hover:underline font-semibold block text-center"
                >
                  Mettre à jour les stocks dans le catalogue &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
