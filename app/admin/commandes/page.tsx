import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice, formatDate } from "@/lib/utils";
import { OrderStatus, Prisma } from "@prisma/client";

export const metadata = {
  title: "Gestion des commandes | Administration",
  robots: { index: false, follow: false },
};

const ITEMS_PER_PAGE = 15;

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case OrderStatus.PAYEE:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Payée</span>;
    case OrderStatus.EN_PREPARATION:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">En préparation</span>;
    case OrderStatus.EXPEDIEE:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Expédiée</span>;
    case OrderStatus.LIVREE:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Livrée</span>;
    case OrderStatus.EN_ATTENTE_PAIEMENT:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-stone-100 text-stone-700">En attente</span>;
    case OrderStatus.ANNULEE:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Annulée</span>;
    default:
      return <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-full bg-stone-100 text-stone-700">{status}</span>;
  }
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    q?: string;
    attention?: string;
    page?: string;
  }>;
}) {
  await requireAdminSession();
  const params = await searchParams;

  const currentStatus = params.status || "ACTIVE"; // default: active orders (excluding pending and cancelled)
  const searchQuery = params.q?.trim() || "";
  const filterAttention = params.attention === "true";
  const currentPage = Math.max(1, parseInt(params.page || "1", 10) || 1);

  // Build Prisma where clause
  const where: Prisma.OrderWhereInput = {};

  if (currentStatus === "ACTIVE") {
    where.status = {
      notIn: [OrderStatus.EN_ATTENTE_PAIEMENT, OrderStatus.ANNULEE],
    };
  } else if (currentStatus === "ALL") {
    // Show absolutely all
  } else if (Object.values(OrderStatus).includes(currentStatus as OrderStatus)) {
    where.status = currentStatus as OrderStatus;
  }

  if (filterAttention) {
    where.needsAttention = true;
  }

  if (searchQuery) {
    where.OR = [
      { orderNumber: { contains: searchQuery, mode: "insensitive" } },
      { firstName: { contains: searchQuery, mode: "insensitive" } },
      { lastName: { contains: searchQuery, mode: "insensitive" } },
      { email: { contains: searchQuery, mode: "insensitive" } },
    ];
  }

  const [totalOrders, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
      include: {
        items: true,
      },
    }),
  ]);

  const totalPages = Math.ceil(totalOrders / ITEMS_PER_PAGE) || 1;

  const statusTabs = [
    { key: "ACTIVE", label: "Commandes actives" },
    { key: "PAYEE", label: "Payées" },
    { key: "EN_PREPARATION", label: "En préparation" },
    { key: "EXPEDIEE", label: "Expédiées" },
    { key: "LIVREE", label: "Livrées" },
    { key: "ANNULEE", label: "Annulées" },
    { key: "ALL", label: "Toutes (avec en attente)" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#ECE7DE] pb-5">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#2C2623]">
            Commandes
          </h1>
          <p className="text-sm text-[#7A726D] mt-1">
            Gérez la préparation des colis, l&apos;expédition et le suivi client.
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="card bg-white p-4 rounded-xl border border-[#ECE7DE] shadow-sm space-y-4">
        {/* Search & Attention toggle */}
        <form method="GET" className="flex flex-col sm:flex-row items-center gap-3">
          <input type="hidden" name="status" value={currentStatus} />
          <div className="relative flex-1 w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7A726D]">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Rechercher par n° de commande, nom ou email..."
              className="w-full pl-9 pr-4 py-2 bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg text-sm focus:outline-none focus:border-[#C5A265] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Link
              href={`/admin/commandes?status=${currentStatus}&attention=${filterAttention ? "false" : "true"}`}
              className={`text-xs px-3 py-2 rounded-lg font-semibold flex items-center gap-1.5 border transition-colors ${
                filterAttention
                  ? "bg-red-500 text-white border-red-600"
                  : "bg-[#FAF8F5] text-[#574F49] border-[#ECE7DE] hover:border-red-300"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${filterAttention ? "bg-white" : "bg-red-500"}`} />
              <span>Attention requise</span>
            </Link>

            <button
              type="submit"
              className="text-xs bg-[#2C2623] hover:bg-[#3C3530] text-white px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              Filtrer
            </button>

            {(searchQuery || filterAttention) && (
              <Link
                href="/admin/commandes"
                className="text-xs text-[#7A726D] hover:underline px-2"
              >
                Réinitialiser
              </Link>
            )}
          </div>
        </form>

        {/* Status navigation tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-t border-[#ECE7DE] pt-3">
          {statusTabs.map((tab) => {
            const isActive = currentStatus === tab.key;
            return (
              <Link
                key={tab.key}
                href={`/admin/commandes?status=${tab.key}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""}${filterAttention ? "&attention=true" : ""}`}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
                  isActive
                    ? "bg-[#C5A265] text-[#1C1917] font-semibold"
                    : "text-[#574F49] hover:bg-[#FAF8F5] hover:text-[#2C2623]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="card bg-white rounded-2xl border border-[#ECE7DE] shadow-sm overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#7A726D]">
            Aucune commande ne correspond aux filtres appliqués.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] text-xs font-semibold uppercase text-[#7A726D] border-b border-[#ECE7DE]">
                <tr>
                  <th className="py-3.5 px-4">N° Commande</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Ville</th>
                  <th className="py-3.5 px-4">Articles</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7DE]">
                {orders.map((order) => {
                  const itemsCount = order.items.reduce(
                    (acc, i) => acc + i.quantity,
                    0
                  );
                  return (
                    <tr
                      key={order.id}
                      className={`hover:bg-[#FAF8F5] transition-colors ${
                        order.needsAttention ? "bg-red-50/40" : ""
                      }`}
                    >
                      <td className="py-4 px-4 font-mono font-bold text-xs text-[#2C2623]">
                        <Link
                          href={`/admin/commandes/${order.id}`}
                          className="hover:underline flex items-center gap-1.5"
                        >
                          <span>{order.orderNumber}</span>
                          {order.needsAttention && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] bg-red-500 text-white font-bold"
                              title="Alerte : stock insuffisant ou anomalie"
                            >
                              Attention
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#7A726D]">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-4 px-4 text-xs">
                        <p className="font-semibold text-[#2C2623]">
                          {order.firstName} {order.lastName}
                        </p>
                        <p className="text-[#7A726D] text-[11px] truncate max-w-[160px]">
                          {order.email}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#574F49]">
                        {order.city} ({order.postalCode})
                      </td>
                      <td className="py-4 px-4 text-xs text-[#574F49]">
                        {itemsCount} {itemsCount > 1 ? "articles" : "article"}
                      </td>
                      <td className="py-4 px-4 font-semibold text-xs text-[#2C2623]">
                        {formatPrice(order.totalInCents)}
                      </td>
                      <td className="py-4 px-4">{getStatusBadge(order.status)}</td>
                      <td className="py-4 px-4 text-right space-x-2">
                        <Link
                          href={`/admin/commandes/${order.id}`}
                          className="text-xs bg-[#FAF8F5] hover:bg-[#F2ECE4] border border-[#ECE7DE] text-[#2C2623] px-3 py-1.5 rounded font-medium transition-colors"
                        >
                          Gérer
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#ECE7DE] flex items-center justify-between text-xs text-[#7A726D]">
            <span>
              Page {currentPage} sur {totalPages} ({totalOrders} commandes au total)
            </span>
            <div className="flex items-center gap-1">
              {currentPage > 1 && (
                <Link
                  href={`/admin/commandes?status=${currentStatus}&page=${currentPage - 1}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""}${filterAttention ? "&attention=true" : ""}`}
                  className="px-3 py-1.5 bg-[#FAF8F5] border border-[#ECE7DE] rounded hover:bg-white text-[#2C2623]"
                >
                  &larr; Précédente
                </Link>
              )}
              {currentPage < totalPages && (
                <Link
                  href={`/admin/commandes?status=${currentStatus}&page=${currentPage + 1}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""}${filterAttention ? "&attention=true" : ""}`}
                  className="px-3 py-1.5 bg-[#FAF8F5] border border-[#ECE7DE] rounded hover:bg-white text-[#2C2623]"
                >
                  Suivante &rarr;
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
