/**
 * Prepares the shop for a client demo:
 *   1. Archives the "ext jsp" test product.
 *   2. Seeds ~5 months of realistic demo orders.
 *
 * Idempotent: re-running removes the previously seeded demo orders
 * (identified by their `stripeSessionId` prefix `demo_seed_`) and regenerates them.
 *
 * Run with:
 *   npx ts-node --project tsconfig.seed.json scripts/prepare-demo.ts
 */

import { OrderStatus, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set.");

const pool = new Pool({
  connectionString,
  max: 5,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const DEMO_PREFIX = "demo_seed_";
const TEST_PRODUCT_SLUG = "ext-jsp";

/* ── Deterministic randomness so the dataset is stable ──────────── */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261126);

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)];
}

/* ── Customer data ──────────────────────────────────────────────── */
const FIRST_NAMES = [
  "Camille", "Sarah", "Inès", "Léa", "Manon", "Chloé", "Amélie", "Sarah",
  "Julie", "Marine", "Sophie", "Nadia", "Fatima", "Lina", "Élodie", "Clara",
  "Anaïs", "Yasmine", "Laura", "Mélanie", "Aurélie", "Sabrina", "Noémie", "Hélène",
];

const LAST_NAMES = [
  "Durand", "Bernard", "Martin", "Petit", "Robert", "Richard", "Moreau",
  "Laurent", "Simon", "Michel", "Lefebvre", "Leroy", "Roux", "David",
  "Bertrand", "Morel", "Fournier", "Girard", "Bonnet", "Dupont", "Lambert",
  "Fontaine", "Rousseau", "Vincent",
];

const CITIES = [
  { city: "Paris", postalCode: "75011" },
  { city: "Lyon", postalCode: "69003" },
  { city: "Marseille", postalCode: "13006" },
  { city: "Bordeaux", postalCode: "33000" },
  { city: "Lille", postalCode: "59000" },
  { city: "Toulouse", postalCode: "31000" },
  { city: "Nantes", postalCode: "44000" },
  { city: "Nice", postalCode: "06000" },
  { city: "Strasbourg", postalCode: "67000" },
  { city: "Montpellier", postalCode: "34000" },
  { city: "Rennes", postalCode: "35000" },
  { city: "Aix-en-Provence", postalCode: "13100" },
];

const STREETS = [
  "12 rue des Lilas", "8 avenue Victor Hugo", "27 rue de la République",
  "5 place du Marché", "44 boulevard Gambetta", "16 rue des Écoles",
  "3 impasse des Tilleuls", "61 rue Pasteur", "9 allée des Roses",
  "38 rue Nationale",
];

const CARRIERS = ["Colissimo", "Chronopost", "Mondial Relay"];

/* ── Status mix based on the age of the order ───────────────────── */
function pickStatus(ageDays: number, r: number): OrderStatus {
  if (ageDays >= 21) {
    if (r < 0.86) return OrderStatus.LIVREE;
    if (r < 0.93) return OrderStatus.EXPEDIEE;
    return OrderStatus.ANNULEE;
  }
  if (ageDays >= 7) {
    if (r < 0.45) return OrderStatus.LIVREE;
    if (r < 0.82) return OrderStatus.EXPEDIEE;
    if (r < 0.94) return OrderStatus.EN_PREPARATION;
    return OrderStatus.ANNULEE;
  }
  if (ageDays >= 2) {
    if (r < 0.28) return OrderStatus.EXPEDIEE;
    if (r < 0.62) return OrderStatus.EN_PREPARATION;
    if (r < 0.88) return OrderStatus.PAYEE;
    if (r < 0.95) return OrderStatus.EN_ATTENTE_PAIEMENT;
    return OrderStatus.ANNULEE;
  }
  if (r < 0.35) return OrderStatus.PAYEE;
  if (r < 0.68) return OrderStatus.EN_PREPARATION;
  return OrderStatus.EN_ATTENTE_PAIEMENT;
}

async function archiveTestProduct() {
  const product = await prisma.product.findUnique({
    where: { slug: TEST_PRODUCT_SLUG },
    select: { id: true, name: true, archived: true },
  });

  if (!product) {
    console.log(`• Produit test "${TEST_PRODUCT_SLUG}" absent — rien à archiver.`);
    return;
  }

  await prisma.product.update({
    where: { id: product.id },
    data: { archived: true, active: false, featured: false },
  });
  console.log(`• Produit test "${product.name}" archivé (masqué de la boutique).`);
}

async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  try {
    const rows = await prisma.$queryRaw<Array<{ nextval: string | bigint | number }>>`
      SELECT nextval('order_number_seq')::text AS nextval
    `;
    const seq = rows[0]?.nextval;
    if (seq) return `HE-${year}-${String(seq).padStart(6, "0")}`;
  } catch {
    // sequence missing — fall back to max existing number
  }

  const last = await prisma.order.findFirst({
    orderBy: { createdAt: "desc" },
    select: { orderNumber: true },
  });
  const match = last?.orderNumber.match(/(\d{4})-(\d+)$/);
  const suffix = match ? Number(match[2]) + 1 : 1;
  return `HE-${year}-${String(suffix).padStart(6, "0")}`;
}

async function seedOrders() {
  /* Remove a previous demo run */
  const previous = await prisma.order.findMany({
    where: { stripeSessionId: { startsWith: DEMO_PREFIX } },
    select: { id: true },
  });
  if (previous.length > 0) {
    const ids = previous.map((order) => order.id);
    await prisma.orderItem.deleteMany({ where: { orderId: { in: ids } } });
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: ids } } });
    await prisma.order.deleteMany({ where: { id: { in: ids } } });
    console.log(`• ${previous.length} anciennes commandes de démo supprimées.`);
  }

  const products = await prisma.product.findMany({
    where: { active: true, archived: false },
    include: { variants: { where: { active: true } } },
  });

  const variants = products.flatMap((product) =>
    product.variants.map((variant) => ({
      id: variant.id,
      productName: product.name,
      length: variant.length,
      color: variant.color,
      priceInCents: variant.priceInCents,
    }))
  );

  if (variants.length === 0) throw new Error("Aucune variante active en catalogue.");

  const now = new Date();
  const months = [
    { offset: -5, target: 12 },
    { offset: -4, target: 15 },
    { offset: -3, target: 18 },
    { offset: -2, target: 24 },
    { offset: -1, target: 29 },
    { offset: 0, target: 30 },
  ];

  type PlannedOrder = { createdAt: Date };
  const planned: PlannedOrder[] = [];

  for (const month of months) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() + month.offset, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + month.offset + 1, 1);
    const upper = Math.min(monthEnd.getTime(), now.getTime() - 60 * 60 * 1000);
    const span = Math.max(upper - monthStart.getTime(), 1);

    for (let i = 0; i < month.target; i += 1) {
      // Slight weekend slowdown, natural clustering
      let pickAt = monthStart.getTime() + Math.floor(rand() * span);
      const day = new Date(pickAt).getDay();
      if (day === 0 && rand() < 0.6) {
        pickAt = monthStart.getTime() + Math.floor(rand() * span);
      }
      const date = new Date(pickAt);
      date.setHours(9 + Math.floor(rand() * 13), Math.floor(rand() * 60), 0, 0);
      planned.push({ createdAt: date });
    }
  }

  planned.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  let seeded = 0;
  let revenue = 0;

  for (let index = 0; index < planned.length; index += 1) {
    const { createdAt } = planned[index];
    const ageDays = (now.getTime() - createdAt.getTime()) / (24 * 60 * 60 * 1000);
    const status = pickStatus(ageDays, rand());

    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const location = pick(CITIES);
    const itemCount = rand() < 0.62 ? 1 : rand() < 0.82 ? 2 : 3;

    const chosen = new Set<number>();
    const items: Array<{
      variantId: string;
      productName: string;
      variantLabel: string;
      priceInCents: number;
      quantity: number;
    }> = [];

    while (items.length < itemCount) {
      const variantIndex = Math.floor(rand() * variants.length);
      if (chosen.has(variantIndex)) continue;
      chosen.add(variantIndex);
      const variant = variants[variantIndex];
      items.push({
        variantId: variant.id,
        productName: variant.productName,
        variantLabel:
          [variant.length, variant.color].filter(Boolean).join(" – ") || "Taille unique",
        priceInCents: variant.priceInCents,
        quantity: rand() < 0.12 ? 2 : 1,
      });
    }

    const subtotal = items.reduce(
      (acc, item) => acc + item.priceInCents * item.quantity,
      0
    );
    const shipping = subtotal >= 15000 ? 0 : 590;
    const total = subtotal + shipping;

    const isPaid =
      status !== OrderStatus.EN_ATTENTE_PAIEMENT && status !== OrderStatus.ANNULEE;
    const paidAt = isPaid ? new Date(createdAt.getTime() + 18 * 60 * 1000) : null;

    const shipped =
      status === OrderStatus.EXPEDIEE || status === OrderStatus.LIVREE
        ? new Date(Math.min(createdAt.getTime() + 26 * 60 * 60 * 1000, now.getTime() - 3600 * 1000))
        : null;

    const needsAttention =
      status !== OrderStatus.LIVREE &&
      status !== OrderStatus.ANNULEE &&
      rand() < 0.05;

    const orderNumber = await nextOrderNumber();

    await prisma.order.create({
      data: {
        orderNumber,
        status,
        firstName: first,
        lastName: last,
        email: `${first.toLowerCase()}.${last.toLowerCase()}${index}@exemple.fr`,
        phone: `06 ${10 + Math.floor(rand() * 89)} ${10 + Math.floor(rand() * 89)} ${10 + Math.floor(rand() * 89)} ${10 + Math.floor(rand() * 89)}`,
        address: pick(STREETS),
        postalCode: location.postalCode,
        city: location.city,
        country: "France",
        subtotalInCents: subtotal,
        shippingInCents: shipping,
        totalInCents: total,
        stripeSessionId: `${DEMO_PREFIX}${String(index + 1).padStart(4, "0")}`,
        paidAt,
        emailsSentAt: createdAt,
        trackingNumber: shipped ? `LX${Math.floor(100000000 + rand() * 899999999)}FR` : null,
        carrier: shipped ? pick(CARRIERS) : null,
        shippedAt: shipped,
        shippingEmailSentAt: shipped,
        needsAttention,
        createdAt,
        updatedAt: createdAt,
        items: { create: items },
        statusHistory: {
          create: [{ status, note: "Commande de démonstration", createdAt }],
        },
      },
    });

    seeded += 1;
    if (isPaid) revenue += total;
  }

  const first = planned[0]?.createdAt;
  const last = planned[planned.length - 1]?.createdAt;

  console.log(
    `• ${seeded} commandes de démonstration créées (${formatDay(first)} → ${formatDay(last)}).`
  );
  console.log(
    `• Chiffre d'affaires de démonstration : ${(revenue / 100).toFixed(2)} € encaissés.`
  );
}

function formatDay(date?: Date) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(date);
}

async function main() {
  console.log("Préparation de la démo…");
  await archiveTestProduct();
  await seedOrders();
  console.log("Terminé.");
}

main()
  .catch((error) => {
    console.error("Erreur:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
