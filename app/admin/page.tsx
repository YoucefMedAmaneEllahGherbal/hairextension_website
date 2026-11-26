import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice, formatDate } from "@/lib/utils";
import { OrderStatus } from "@prisma/client";
import { RevenueAreaChart } from "./components/DashboardCharts";
import { DeltaBadge } from "./components/DeltaBadge";
import {
  AlertIcon,
  BagIcon,
  CardIcon,
  CheckIcon,
  HairStrandIcon,
  PackageIcon,
  TruckIcon,
} from "@/components/ui/ShopIcons";

export const metadata = {
  title: "Tableau de bord | Administration",
  robots: { index: false, follow: false },
};

// Authenticated, live data: allow a blocking (non-instant) route
export const instant = false;

const REVENUE_STATUSES = [
  OrderStatus.PAYEE,
  OrderStatus.EN_PREPARATION,
  OrderStatus.EXPEDIEE,
  OrderStatus.LIVREE,
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  EN_ATTENTE_PAIEMENT: "En attente",
  PAYEE: "Payée",
  EN_PREPARATION: "En préparation",
  EXPEDIEE: "Expédiée",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};

const STATUS_BADGE: Record<OrderStatus, string> = {
  EN_ATTENTE_PAIEMENT: "border-border bg-beige text-muted",
  PAYEE: "border-gold/40 bg-gold/15 text-gold-dark",
  EN_PREPARATION: "border-amber-200 bg-amber-50 text-amber-800",
  EXPEDIEE: "border-rose/50 bg-rose/20 text-rose-dark",
  LIVREE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  ANNULEE: "border-red-200 bg-red-50 text-red-700",
};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function shortDay(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  note,
  href,
}: {
  label: string;
  value: string;
  icon: (props: { className?: string }) => React.ReactElement;
  delta?: number | null;
  note?: string;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center gap-2.5 text-gold-dark">
        <Icon className="h-4 w-4" />
        <p className="text-[0.78rem] font-medium text-muted">{label}</p>
      </div>
      <p className="mt-3 font-heading text-[1.85rem] font-bold leading-none text-brown">
        {value}
      </p>
      <div className="mt-3 flex min-h-[1.4rem] items-center gap-2 text-xs text-muted">
        {delta !== undefined && <DeltaBadge delta={delta} />}
        {note && <span className="truncate">{note}</span>}
      </div>
    </>
  );

  const className =
    "rounded-2xl border border-border/80 bg-surface p-6 shadow-[0_1px_2px_rgba(92,61,46,0.04)] transition-colors";

  return href ? (
    <Link href={href} className={`${className} hover:border-gold/50`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const session = await requireAdminSession();
  const { msg } = await searchParams;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const start30 = new Date(today);
  start30.setDate(start30.getDate() - 29);

  const [
    last30Orders,
    monthAggregate,
    previousMonthAggregate,
    totalAggregate,
    prepareCount,
    awaitingPaymentAggregate,
    needsAttentionCount,
    lowStockCount,
    recentOrders,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: REVENUE_STATUSES }, createdAt: { gte: start30 } },
      select: { createdAt: true, totalInCents: true },
    }),
    prisma.order.aggregate({
      where: { status: { in: REVENUE_STATUSES }, createdAt: { gte: startOfMonth } },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: {
        status: { in: REVENUE_STATUSES },
        createdAt: { gte: startOfPreviousMonth, lt: startOfMonth },
      },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { status: { in: REVENUE_STATUSES } },
      _sum: { totalInCents: true },
    }),
    prisma.order.count({
      where: { status: { in: [OrderStatus.PAYEE, OrderStatus.EN_PREPARATION] } },
    }),
    prisma.order.aggregate({
      where: { status: OrderStatus.EN_ATTENTE_PAIEMENT },
      _sum: { totalInCents: true },
      _count: { _all: true },
    }),
    prisma.order.count({ where: { needsAttention: true } }),
    prisma.productVariant.count({
      where: {
        active: true,
        stock: { lte: 3 },
        product: { active: true, archived: false },
      },
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
  ]);

  const monthRevenue = monthAggregate._sum.totalInCents ?? 0;
  const monthOrders = monthAggregate._count._all;
  const previousRevenue = previousMonthAggregate._sum.totalInCents ?? 0;
  const previousOrders = previousMonthAggregate._count._all;
  const revenueDelta = percentDelta(monthRevenue, previousRevenue);
  const ordersDelta = percentDelta(monthOrders, previousOrders);
  const averageBasket = monthOrders > 0 ? Math.round(monthRevenue / monthOrders) : 0;
  const previousAverage =
    previousOrders > 0 ? Math.round(previousRevenue / previousOrders) : 0;
  const basketDelta = percentDelta(averageBasket, previousAverage);
  const totalRevenue = totalAggregate._sum.totalInCents ?? 0;
  const awaitingPaymentAmount = awaitingPaymentAggregate._sum.totalInCents ?? 0;
  const awaitingPaymentCount = awaitingPaymentAggregate._count._all;

  const days = Array.from({ length: 30 }, (_, index) => {
    const day = new Date(start30);
    day.setDate(start30.getDate() + index);
    return day;
  });

  const dailyRevenue = new Map<string, number>();
  for (const order of last30Orders) {
    const key = dateKey(order.createdAt);
    dailyRevenue.set(key, (dailyRevenue.get(key) ?? 0) + order.totalInCents);
  }

  const revenueSeries = days.map((day) => ({
    label: shortDay(day),
    value: dailyRevenue.get(dateKey(day)) ?? 0,
  }));

  const revenue30 = revenueSeries.reduce((acc, point) => acc + point.value, 0);
  const orders30 = last30Orders.length;
  const averageDailyRevenue = Math.round(revenue30 / days.length);

  const rawTodayLabel = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
  const todayLabel = rawTodayLabel.charAt(0).toUpperCase() + rawTodayLabel.slice(1);

  const todo = [
    {
      label: "Colis à préparer",
      detail: prepareCount > 1 ? `${prepareCount} commandes` : `${prepareCount} commande`,
      value: prepareCount,
      href: "/admin/commandes?status=PAYEE",
      icon: TruckIcon,
    },
    {
      label: "Paiements en attente",
      detail: formatPrice(awaitingPaymentAmount),
      value: awaitingPaymentCount,
      href: "/admin/commandes?status=EN_ATTENTE_PAIEMENT",
      icon: CardIcon,
    },
    {
      label: "Alertes de stock",
      detail: "variantes à 3 unités ou moins",
      value: lowStockCount,
      href: "/admin/produits",
      icon: PackageIcon,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {msg === "mot_de_passe_modifie" && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-800">
          <CheckIcon className="h-4 w-4" />
          <span>Votre mot de passe a été mis à jour avec succès.</span>
        </div>
      )}

      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-brown md:text-[2.4rem]">
            Tableau de bord
          </h1>
          <p className="mt-2 text-[0.95rem] text-muted">
            Bonjour {session.name || session.email} — {todayLabel}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/finances" className="btn-outline !px-4 !py-2.5 !text-xs">
            Voir les finances
          </Link>
          <Link href="/admin/commandes" className="btn-primary !px-4 !py-2.5 !text-xs">
            Gérer les commandes
          </Link>
        </div>
      </header>

      {needsAttentionCount > 0 && (
        <Link
          href="/admin/commandes?attention=true"
          className="flex items-center justify-between gap-4 rounded-2xl border border-rose-dark/25 bg-rose/10 px-5 py-4 transition-colors hover:border-rose-dark/50"
        >
          <span className="flex items-center gap-3 text-sm text-brown">
            <AlertIcon className="h-4 w-4 shrink-0 text-rose-dark" />
            <span>
              <strong className="font-semibold">{needsAttentionCount}</strong>{" "}
              commande{needsAttentionCount > 1 ? "s" : ""} à vérifier (stock ou
              paiement).
            </span>
          </span>
          <span className="shrink-0 text-xs font-semibold text-rose-dark">Voir →</span>
        </Link>
      )}

      {/* ── KPIs ───────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Chiffre d'affaires du mois"
          value={formatPrice(monthRevenue)}
          icon={CardIcon}
          delta={revenueDelta}
          note="vs mois précédent"
        />
        <KpiCard
          label="Commandes du mois"
          value={String(monthOrders)}
          icon={BagIcon}
          delta={ordersDelta}
          note={`${orders30} sur 30 jours`}
          href="/admin/commandes"
        />
        <KpiCard
          label="Panier moyen"
          value={averageBasket > 0 ? formatPrice(averageBasket) : "—"}
          icon={HairStrandIcon}
          delta={basketDelta}
          note="vs mois précédent"
        />
        <KpiCard
          label="Colis à expédier"
          value={String(prepareCount)}
          icon={TruckIcon}
          note={prepareCount > 0 ? "à traiter aujourd'hui" : "rien en attente"}
          href="/admin/commandes?status=PAYEE"
        />
      </section>

      {/* ── Revenue + to-do ────────────────────────────────────── */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-surface p-6 md:p-7 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-brown">
                Chiffre d&apos;affaires
              </h2>
              <p className="mt-1 text-sm text-muted">30 derniers jours</p>
            </div>
            <div className="text-right">
              <p className="font-heading text-2xl font-bold text-brown">
                {formatPrice(revenue30)}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                soit {formatPrice(averageDailyRevenue)} / jour
              </p>
            </div>
          </div>

          <div className="mt-5">
            <RevenueAreaChart points={revenueSeries} height={250} />
          </div>

          <p className="mt-3 text-xs text-muted">
            {formatPrice(totalRevenue)} encaissés depuis l&apos;ouverture de la boutique.
          </p>
        </div>

        <div className="flex flex-col rounded-2xl border border-border/80 bg-surface p-6">
          <h2 className="font-heading text-xl font-bold text-brown">À traiter</h2>
          <p className="mt-1 text-sm text-muted">Les points qui demandent votre attention</p>

          <ul className="mt-5 flex-1 space-y-1">
            {todo.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group flex items-center gap-3.5 rounded-xl px-3 py-3 transition-colors hover:bg-cream/70"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-beige text-gold-dark">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-brown">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-muted">{item.detail}</span>
                  </span>
                  <span
                    className={`text-base font-semibold ${
                      item.value > 0 ? "text-brown" : "text-muted/60"
                    }`}
                  >
                    {item.value}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/admin/finances"
            className="mt-4 flex items-center justify-between rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm font-semibold text-gold-dark transition-colors hover:border-gold/60 hover:bg-gold/15"
          >
            <span>Tableau financier complet</span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      {/* ── Recent orders ──────────────────────────────────────── */}
      <section className="overflow-hidden rounded-2xl border border-border/80 bg-surface">
        <div className="flex items-center justify-between gap-3 px-6 py-5">
          <div>
            <h2 className="font-heading text-xl font-bold text-brown">
              Commandes récentes
            </h2>
            <p className="mt-1 text-sm text-muted">Les 6 dernières commandes reçues</p>
          </div>
          <Link
            href="/admin/commandes"
            className="shrink-0 text-xs font-semibold text-gold-dark hover:text-brown"
          >
            Tout voir →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="px-6 pb-10 pt-2 text-center text-sm text-muted">
            Aucune commande pour le moment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-y border-border/70 bg-cream/50 text-[0.7rem] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Commande</th>
                  <th className="px-4 py-3 font-semibold">Client</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-sm">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className={`transition-colors hover:bg-cream/40 ${
                      order.needsAttention ? "bg-rose/5" : ""
                    }`}
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-brown">
                        {order.orderNumber}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {formatDate(order.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="block max-w-[10rem] truncate font-medium text-brown">
                        {order.firstName} {order.lastName}
                      </span>
                      <span className="block max-w-[10rem] truncate text-xs text-muted">
                        {order.city}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-semibold text-brown">
                      {formatPrice(order.totalInCents)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/commandes/${order.id}`}
                        className="rounded-lg border border-border bg-cream px-3 py-1.5 text-xs font-semibold text-brown transition-colors hover:border-gold/60 hover:text-gold-dark"
                      >
                        Gérer
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
