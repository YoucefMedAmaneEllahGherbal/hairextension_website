/**
 * Prisma seed script – creates categories, products, variants and images.
 * Run with: npm run db:seed
 */

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set.");

const pool = new Pool({
  connectionString,
  max: 5,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Helper: convert euros to centimes
const eur = (euros: number) => Math.round(euros * 100);

async function main() {
  console.log("🌱 Seeding database...");

  // ── Admin user ──────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@votreboutique.fr";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "changeme123";
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { password: hashedPassword, mustChangePassword: true },
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: "Administrateur",
      mustChangePassword: true,
    },
  });

  // ── Categories ─────────────────────────────────────────────────
  const categoryDefs = [
    { name: "Extensions Clip-in", slug: "clip-in" },
    { name: "Extensions Tape-in", slug: "tape-in" },
    { name: "Extensions Micro-ring", slug: "micro-ring" },
    { name: "Extensions Kératine", slug: "keratine" },
    { name: "Perruques", slug: "perruques" },
  ];

  const categories = [];
  for (const def of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: def.slug },
      update: {},
      create: def,
    });
    categories.push(cat);
  }

  const [clipIn, tapeIn, microRing, keratine, perruques] = categories;

  // ── Products ───────────────────────────────────────────────────
  const products = [
    {
      name: "Extensions Clip-in Naturelles Lisses",
      slug: "extensions-clip-in-naturelles-lisses",
      description:
        "Nos extensions clip-in sont fabriquées à partir de cheveux 100 % naturels remy, douces et faciles à poser. Idéales pour ajouter du volume et de la longueur en quelques minutes.",
      categoryId: clipIn.id,
      featured: true,
      images: [
        { url: "/images/products/clip-in-lisses-1.jpg", alt: "Extensions clip-in lisses noir naturel", position: 0 },
        { url: "/images/products/clip-in-lisses-2.jpg", alt: "Extensions clip-in lisses – vue de profil", position: 1 },
      ],
      variants: [
        { length: "40 cm", color: "Noir naturel", priceInCents: eur(59.90), stock: 25 },
        { length: "40 cm", color: "Châtain moyen", priceInCents: eur(59.90), stock: 20 },
        { length: "50 cm", color: "Noir naturel", priceInCents: eur(79.90), stock: 15 },
        { length: "50 cm", color: "Châtain moyen", priceInCents: eur(79.90), stock: 18 },
        { length: "60 cm", color: "Noir naturel", priceInCents: eur(99.90), stock: 10 },
        { length: "60 cm", color: "Blond doré", priceInCents: eur(99.90), stock: 8 },
      ],
    },
    {
      name: "Extensions Clip-in Bouclées",
      slug: "extensions-clip-in-bouclees",
      description:
        "Extensions clip-in bouclées en cheveux remy naturels. Parfaites pour harmoniser avec vos boucles naturelles ou créer un look romantique et glamour.",
      categoryId: clipIn.id,
      featured: true,
      images: [
        { url: "/images/products/clip-in-bouclees-1.jpg", alt: "Extensions clip-in bouclées", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Noir naturel", priceInCents: eur(64.90), stock: 20 },
        { length: "40 cm", color: "Châtain foncé", priceInCents: eur(64.90), stock: 15 },
        { length: "50 cm", color: "Châtain foncé", priceInCents: eur(84.90), stock: 12 },
      ],
    },
    {
      name: "Extensions Tape-in Invisibles",
      slug: "extensions-tape-in-invisibles",
      description:
        "Nos extensions tape-in offrent un rendu ultra-naturel grâce à leur fine bande adhésive transparente. Elles se fondent parfaitement dans vos cheveux et durent jusqu'à 8 semaines.",
      categoryId: tapeIn.id,
      featured: true,
      images: [
        { url: "/images/products/tape-in-1.jpg", alt: "Extensions tape-in invisibles", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Châtain moyen", priceInCents: eur(89.90), stock: 20 },
        { length: "40 cm", color: "Blond naturel", priceInCents: eur(89.90), stock: 18 },
        { length: "50 cm", color: "Châtain moyen", priceInCents: eur(119.90), stock: 10 },
        { length: "50 cm", color: "Blond naturel", priceInCents: eur(119.90), stock: 12 },
      ],
    },
    {
      name: "Extensions Micro-ring Premium",
      slug: "extensions-micro-ring-premium",
      description:
        "Les extensions micro-ring s'intègrent mèche par mèche sans colle ni chaleur. Résultat naturel longue durée, idéal pour les cheveux épais. Poses en salon recommandée.",
      categoryId: microRing.id,
      featured: false,
      images: [
        { url: "/images/products/micro-ring-1.jpg", alt: "Extensions micro-ring premium", position: 0 },
      ],
      variants: [
        { length: "50 cm", color: "Noir naturel", priceInCents: eur(149.90), stock: 10 },
        { length: "50 cm", color: "Châtain foncé", priceInCents: eur(149.90), stock: 8 },
        { length: "60 cm", color: "Châtain foncé", priceInCents: eur(179.90), stock: 6 },
      ],
    },
    {
      name: "Extensions Kératine Fusion",
      slug: "extensions-keratine-fusion",
      description:
        "Extensions à la kératine pour une tenue de 3 à 6 mois. Chaque mèche est fixée grâce à une kératine de qualité supérieure qui respecte vos cheveux naturels.",
      categoryId: keratine.id,
      featured: true,
      images: [
        { url: "/images/products/keratine-1.jpg", alt: "Extensions kératine fusion", position: 0 },
      ],
      variants: [
        { length: "50 cm", color: "Châtain moyen", priceInCents: eur(199.90), stock: 8 },
        { length: "60 cm", color: "Châtain moyen", priceInCents: eur(239.90), stock: 5 },
        { length: "60 cm", color: "Blond doré", priceInCents: eur(239.90), stock: 4 },
      ],
    },
    {
      name: "Perruque Full Lace – Lisse",
      slug: "perruque-full-lace-lisse",
      description:
        "Perruque full lace en cheveux 100 % naturels remy. Légère, respirante, avec une raie naturelle ajustable. Idéale pour changer de look en quelques secondes.",
      categoryId: perruques.id,
      featured: true,
      images: [
        { url: "/images/products/perruque-lisse-1.jpg", alt: "Perruque full lace lisse", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Noir naturel", priceInCents: eur(299.90), stock: 5 },
        { length: "50 cm", color: "Noir naturel", priceInCents: eur(349.90), stock: 4 },
        { length: "40 cm", color: "Châtain moyen", priceInCents: eur(299.90), stock: 3 },
      ],
    },
    {
      name: "Perruque HD Lace – Bouclée",
      slug: "perruque-hd-lace-bouclee",
      description:
        "Perruque HD lace bouclée ultra-réaliste. La dentelle HD se fond parfaitement sur tous les types de teintes de peau. Cheveux remy naturels de haute qualité.",
      categoryId: perruques.id,
      featured: false,
      images: [
        { url: "/images/products/perruque-bouclee-1.jpg", alt: "Perruque HD lace bouclée", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Noir naturel", priceInCents: eur(329.90), stock: 4 },
        { length: "50 cm", color: "Noir naturel", priceInCents: eur(379.90), stock: 3 },
      ],
    },
    {
      name: "Extensions Clip-in Colorées – Mèches",
      slug: "extensions-clip-in-colorees-meches",
      description:
        "Ajoutez une touche de couleur avec nos mèches clip-in colorées. Sans décoloration ni coloration permanente, elles se posent et se retirent en un instant.",
      categoryId: clipIn.id,
      featured: false,
      images: [
        { url: "/images/products/clip-in-color-1.jpg", alt: "Extensions clip-in colorées", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Bordeaux", priceInCents: eur(29.90), stock: 30 },
        { length: "40 cm", color: "Caramel", priceInCents: eur(29.90), stock: 25 },
        { length: "40 cm", color: "Cuivre", priceInCents: eur(29.90), stock: 20 },
        { length: "50 cm", color: "Bordeaux", priceInCents: eur(39.90), stock: 15 },
        { length: "50 cm", color: "Caramel", priceInCents: eur(39.90), stock: 12 },
      ],
    },
    {
      name: "Extensions Tape-in Ombré",
      slug: "extensions-tape-in-ombre",
      description:
        "Nos extensions tape-in ombré combinent deux nuances de couleur pour un effet dégradé élégant et naturel. Idéales pour un look tendance sans passer chez le coiffeur.",
      categoryId: tapeIn.id,
      featured: false,
      images: [
        { url: "/images/products/tape-in-ombre-1.jpg", alt: "Extensions tape-in ombré", position: 0 },
      ],
      variants: [
        { length: "40 cm", color: "Châtain / Blond caramel", priceInCents: eur(94.90), stock: 15 },
        { length: "50 cm", color: "Châtain / Blond caramel", priceInCents: eur(124.90), stock: 10 },
        { length: "50 cm", color: "Noir / Châtain", priceInCents: eur(124.90), stock: 8 },
      ],
    },
    {
      name: "Kit Entretien Extensions",
      slug: "kit-entretien-extensions",
      description:
        "Prolongez la vie de vos extensions avec notre kit d'entretien professionnel : shampoing sans sulfate, masque nourrissant, peigne démêlant et spray protecteur thermique.",
      categoryId: clipIn.id,
      featured: false,
      images: [
        { url: "/images/products/kit-entretien-1.jpg", alt: "Kit entretien extensions cheveux", position: 0 },
      ],
      variants: [
        { length: null, color: null, priceInCents: eur(49.90), stock: 50 },
      ],
    },
  ];

  for (const product of products) {
    const { images, variants, ...productData } = product;

    const created = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: { ...productData },
      create: { ...productData },
    });

    // Recreate images
    await prisma.productImage.deleteMany({ where: { productId: created.id } });
    for (const img of images) {
      await prisma.productImage.create({ data: { ...img, productId: created.id } });
    }

    // Recreate variants (only if none exist yet to preserve stock in dev)
    const existingVariants = await prisma.productVariant.count({
      where: { productId: created.id },
    });
    if (existingVariants === 0) {
      for (const variant of variants) {
        await prisma.productVariant.create({
          data: { ...variant, productId: created.id },
        });
      }
    }
  }

  console.log("✅ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
