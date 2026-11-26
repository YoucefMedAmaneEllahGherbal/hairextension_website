import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice } from "@/lib/utils";
import { OrderStatus } from "@prisma/client";
import {
  MonthlyBarChart,
  OrdersBarChart,
  RevenueAreaChart,
  StatusDonut,
} from "../components/DashboardCharts";
import { DeltaBadge } from "../components/DeltaBadge";

export const metadata = {
  title: "Finances | Administration",
  robots: { index: false, follow: false },
};

export const instant = false;

const REVENUE_STATUSES = [
  OrderStatus.PAYEE,
  OrderStatus.EN_PREPARATION,
  OrderStatus.EXPEDIEE,
  OrderStatus.LIVREE,
];

const STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  EN_ATTENTE_PAIEMENT: { label: "En attente", color: "#d9cfc3" },
  PAYEE: { label: "Payée", color: "#c9a96e" },
  EN_PREPARATION: { label: "En préparation", color: "#8b5e4a" },
  EXPEDIEE: { label: "Expédiée", color: "#c7868c" },
  LIVREE: { label: "Livrée", color: "#7f9c76" },
  ANNULEE: { label: "Annulée", color: "#a86b63" },
};

const PERIODS = [
  { key: "7", label: "7 jours", days: 7 },
  { key: "30", label: "30 jours", days: 30 },
  { key: "90", label: "90 jours", days: 90 },
] as const;

function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function shortDay(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function shortMonth(date: Date) {
  const raw = new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date);
  return raw.replace(".", "");
}

function longMonth(date: Date) {
  const raw = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

function StatCard({
  label,
  value,
  delta,
  note,
}: {
  label: string;
  value: string;
  delta?: number | null;
  note?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-surface p-6">
      <p className="text-[0.85rem] text-muted">{label}</p>
      <p className="mt-2.5 font-heading text-[1.9rem] font-bold leading-none text-brown">
        {value}
      </p>
      <div className="mt-3 flex min-h-[1.4rem] items-center gap-2 text-xs text-muted">
        {delta !== undefined && <DeltaBadge delta={delta} />}
        {note && <span className="truncate">{note}</span>}
      </div>
    </div>
  );
}

export default async function AdminFinancesPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;

  const period =
    PERIODS.find((option) => option.key === params.periode) ?? PERIODS[1];
  const days = period.days;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(today);
  start.setDate(start.getDate() - (days - 1));
  const previousStart = new Date(start);
  previousStart.setDate(previousStart.getDate() - days);

  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const twelveMonthsAgo = new Date(
    currentMonthStart.getFullYear(),
    currentMonthStart.getMonth() - 11,
    1
  );

  const [
    periodOrders,
    previousAggregate,
    pendingAggregate,
    monthlyOrders,
    statusGroups,
    periodItems,
    totalAggregate,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: REVENUE_STATUSES }, createdAt: { gte: start } },
      select: {
        createdAt: true,
        totalInCents: true,
        status: true,
        items: { select: { quantity: true } },
      },
    }),
    prisma.order.aggregate({
      where: {
        status: { in: REVENUE_STATUSES },
        createdAt: { gte: previousStart, lt: start },
      },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { status: OrderStatus.EN_ATTENTE_PAIEMENT },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
    prisma.order.findMany({
      where: { status: { in: REVENUE_STATUSES }, createdAt: { gte: twelveMonthsAgo } },
      select: { createdAt: true, totalInCents: true },
    }),
    prisma.order.groupBy({
      by: ["status"],
      where: { createdAt: { gte: start } },
      _count: { _all: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { status: { in: REVENUE_STATUSES }, createdAt: { gte: start } } },
      select: { quantity: true, priceInCents: true, productName: true },
    }),
    prisma.order.aggregate({
      where: { status: { in: REVENUE_STATUSES } },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
  ]);

  /* ── Period totals ──────────────────────────────────────────── */
  const periodRevenue = periodOrders.reduce((acc, order) => acc + order.totalInCents, 0);
  const periodOrderCount = periodOrders.length;
  const periodUnits = periodOrders.reduce(
    (acc, order) => acc + order.items.reduce((sum, item) => sum + item.quantity, 0),
    0
  );
  const previousRevenue = previousAggregate._sum.totalInCents ?? 0;
  const previousOrderCount = previousAggregate._count._all;
  const averageBasket = periodOrderCount > 0 ? Math.round(periodRevenue / periodOrderCount) : 0;
  const previousAverage =
    previousOrderCount > 0 ? Math.round(previousRevenue / previousOrderCount) : 0;
  const pendingAmount = pendingAggregate._sum.totalInCents ?? 0;
  const pendingCount = pendingAggregate._count._all;
  const lifetimeRevenue = totalAggregate._sum.totalInCents ?? 0;

  /* ── Daily series ───────────────────────────────────────────── */
  const dayList = Array.from({ length: days }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });

  const dailyBuckets = new Map<string, { revenue: number; orders: number }>();
  for (const order of periodOrders) {
    const key = dateKey(order.createdAt);
    const bucket = dailyBuckets.get(key) ?? { revenue: 0, orders: 0 };
    bucket.revenue += order.totalInCents;
    bucket.orders += 1;
    dailyBuckets.set(key, bucket);
  }

  const revenueSeries = dayList.map((day) => ({
    label: shortDay(day),
    value: dailyBuckets.get(dateKey(day))?.revenue ?? 0,
  }));

  const orderSeries = dayList.map((day) => ({
    label: shortDay(day),
    value: dailyBuckets.get(dateKey(day))?.orders ?? 0,
  }));

  const bestDay = revenueSeries.reduce(
    (best, point) => (point.value > best.value ? point : best),
    revenueSeries[0]
  );
  const activeDays = revenueSeries.filter((point) => point.value > 0).length;
  const averageDay = Math.round(periodRevenue / Math.max(activeDays, 1));

  /* ── Monthly series (12 months) ─────────────────────────────── */
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(
      currentMonthStart.getFullYear(),
      currentMonthStart.getMonth() - (11 - index),
      1
    );
    return {
      date,
      label: shortMonth(date),
      fullLabel: longMonth(date),
      revenue: 0,
      orders: 0,
    };
  });

  const monthIndex = new Map(months.map((month) => [monthKey(month.date), month]));
  for (const order of monthlyOrders) {
    const bucket = monthIndex.get(monthKey(order.createdAt));
    if (!bucket) continue;
    bucket.revenue += order.totalInCents;
    bucket.orders += 1;
  }

  /* ── Status split ───────────────────────────────────────────── */
  const statusCounts = new Map(statusGroups.map((group) => [group.status, group._count._all]));
  const statusSegments = (Object.keys(STATUS_META) as OrderStatus[])
    .map((status) => ({
      label: STATUS_META[status].label,
      color: STATUS_META[status].color,
      value: statusCounts.get(status) ?? 0,
    }))
    .filter((segment) => segment.value > 0);

  /* ── Best sellers over the period ───────────────────────────── */
  const productStats = new Map<string, { name: string; units: number; revenue: number }>();
  for (const item of periodItems) {
    const entry =
      productStats.get(item.productName) ?? { name: item.productName, units: 0, revenue: 0 };
    entry.units += item.quantity;
    entry.revenue += item.quantity * item.priceInCents;
    productStats.set(item.productName, entry);
  }
  const bestSellers = [...productStats.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const bestSellerMax = Math.max(...bestSellers.map((product) => product.revenue), 1);

  /* ── Last 6 months table, newest first ──────────────────────── */
  const tableMonths = months
    .map((month, index) => ({
      ...month,
      previousRevenue: index > 0 ? months[index - 1].revenue : 0,
      delta:
        index > 0
          ? percentDelta(month.revenue, months[index - 1].revenue)
          : null,
    }))
    .slice(-6)
    .reverse();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex flex-col gap-5 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-brown md:text-[2.4rem]">
            Finances
          </h1>
          <p className="mt-2 text-[0.95rem] text-muted">
            Revenus, panier moyen et performance commerciale de la boutique.
          </p>
        </div>

        <div
          className="flex items-center gap-1 rounded-full border border-border/80 bg-surface p-1"
          role="group"
          aria-label="Choisir la période"
        >
          {PERIODS.map((option) => {
            const isActive = option.key === period.key;
            return (
              <Link
                key={option.key}
                href={`/admin/finances?periode=${option.key}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-brown text-cream"
                    : "text-muted hover:bg-cream hover:text-brown"
                }`}
                aria-current={isActive ? "true" : undefined}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* ── KPIs ───────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`CA · ${period.label}`}
          value={formatPrice(periodRevenue)}
          delta={percentDelta(periodRevenue, previousRevenue)}
          note="vs période précédente"
        />
        <StatCard
          label="Commandes payées"
          value={String(periodOrderCount)}
          delta={percentDelta(periodOrderCount, previousOrderCount)}
          note={`${periodUnits} article${periodUnits > 1 ? "s" : ""} vendu${periodUnits > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Panier moyen"
          value={averageBasket > 0 ? formatPrice(averageBasket) : "—"}
          delta={percentDelta(averageBasket, previousAverage)}
          note={`${formatPrice(averageDay)} par jour actif`}
        />
        <StatCard
          label="En attente d'encaissement"
          value={formatPrice(pendingAmount)}
          note={`${pendingCount} commande${pendingCount > 1 ? "s" : ""} non payée${pendingCount > 1 ? "s" : ""}`}
        />
      </section>

      {/* ── Revenue trend + status split ───────────────────────── */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-surface p-6 md:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-brown">
                Évolution du chiffre d&apos;affaires
              </h2>
              <p className="mt-1 text-sm text-muted">
                {period.label} · {periodOrderCount} commande
                {periodOrderCount > 1 ? "s" : ""} encaissée{periodOrderCount > 1 ? "s" : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">Meilleure journée</p>
              <p className="mt-1 font-heading text-lg font-bold text-brown">
                {bestDay.value > 0 ? formatPrice(bestDay.value) : "—"}
              </p>
              <p className="text-xs text-muted">{bestDay.label}</p>
            </div>
          </div>

          <div className="mt-6">
            <RevenueAreaChart points={revenueSeries} height={270} />
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-surface p-6">
          <h2 className="font-heading text-xl font-bold text-brown">Statuts</h2>
          <p className="mt-1 text-sm text-muted">Sur la période sélectionnée</p>
          <div className="mt-6">
            {statusSegments.length > 0 ? (
              <StatusDonut segments={statusSegments} />
            ) : (
              <p className="py-10 text-center text-sm text-muted">
                Aucune commande sur cette période.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ── Monthly revenue + top products ─────────────────────── */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-surface p-6 md:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-brown">
                Chiffre d&apos;affaires mensuel
              </h2>
              <p className="mt-1 text-sm text-muted">12 derniers mois</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">Cumul sur 12 mois</p>
              <p className="mt-1 font-heading text-lg font-bold text-brown">
                {formatPrice(months.reduce((acc, month) => acc + month.revenue, 0))}
              </p>
            </div>
          </div>
          <div className="mt-6">
            <MonthlyBarChart
              points={months.map((month) => ({
                label: month.label,
                value: month.revenue,
              }))}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-surface p-6 md:p-7">
          <h2 className="font-heading text-xl font-bold text-brown">Meilleures ventes</h2>
          <p className="mt-1 text-sm text-muted">
            {period.label} · par chiffre d&apos;affaires
          </p>

          {bestSellers.length > 0 ? (
            <ul className="mt-5 space-y-4">
              {bestSellers.map((product, index) => (
                <li key={product.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="text-xs font-semibold text-muted">{index + 1}.</span>
                      <span className="truncate font-medium text-brown">{product.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {product.units} u.
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-beige">
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{
                          width: `${Math.max((product.revenue / bestSellerMax) * 100, 4)}%`,
                        }}
                      />
                    </div>
                    <span className="w-20 shrink-0 text-right text-xs font-semibold text-brown">
                      {formatPrice(product.revenue)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted">
              Les ventes apparaîtront ici dès la première commande payée.
            </p>
          )}
        </div>
      </section>

      {/* ── Daily orders + monthly table ───────────────────────── */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-surface p-6 md:p-7">
          <h2 className="font-heading text-xl font-bold text-brown">Volume de commandes</h2>
          <p className="mt-1 text-sm text-muted">Par jour · {period.label}</p>
          <div className="mt-5">
            <OrdersBarChart points={orderSeries} height={200} />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/80 bg-surface lg:col-span-2">
          <div className="px-6 py-5">
            <h2 className="font-heading text-xl font-bold text-brown">Synthèse mensuelle</h2>
            <p className="mt-1 text-sm text-muted">6 derniers mois · {formatPrice(lifetimeRevenue)} encaissés au total</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-border/70 bg-cream/50 text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Mois</th>
                  <th className="px-4 py-3 text-right font-semibold">Commandes</th>
                  <th className="px-4 py-3 text-right font-semibold">CA</th>
                  <th className="px-4 py-3 text-right font-semibold">Panier moyen</th>
                  <th className="px-6 py-3 text-right font-semibold">Évolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {tableMonths.map((month) => (
                  <tr key={month.fullLabel} className="transition-colors hover:bg-cream/40">
                    <td className="px-6 py-3.5 font-medium text-brown">{month.fullLabel}</td>
                    <td className="px-4 py-3.5 text-right text-brown-light">{month.orders}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-brown">
                      {formatPrice(month.revenue)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-brown-light">
                      {month.orders > 0 ? formatPrice(Math.round(month.revenue / month.orders)) : "—"}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {month.delta === null ? (
                        <span className="text-xs text-muted">—</span>
                      ) : (
                        <DeltaBadge delta={month.delta} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <p className="pb-2 text-xs text-muted">
        Le chiffre d&apos;affaires regroupe les commandes payées, en préparation,
        expédiées et livrées. Les commandes annulées et en attente de paiement sont
        exclues.
      </p>
    </div>
  );
}
