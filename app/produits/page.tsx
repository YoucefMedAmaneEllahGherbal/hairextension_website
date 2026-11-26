import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";
import { SearchIcon } from "@/components/ui/ShopIcons";
import type { Prisma } from "@prisma/client";

export const metadata: Metadata = {
  title: "Catalogue complet – Extensions & Perruques Naturelles",
  description:
    "Découvrez notre gamme complète d'extensions de cheveux 100 % naturels et perruques haut de gamme. Filtrez par type, longueur, teinte et budget.",
  openGraph: {
    title: "Catalogue – Luxe Hair Paris",
    description: "Toutes nos extensions de cheveux et perruques haut de gamme.",
  },
};

interface SearchParams {
  categorie?: string;
  longueur?: string;
  couleur?: string;
  prixMax?: string;
  tri?: string;
}

function CatalogueSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-8 bg-beige w-64 rounded-md" />
      <div className="flex gap-8 items-start">
        <div className="hidden lg:block w-64 h-96 bg-beige rounded-xl" />
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-[3/4] bg-beige rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function CatalogueContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { categorie, longueur, couleur, prixMax, tri } = params;

  const maxPriceInCents = prixMax ? Number(prixMax) * 100 : undefined;

  // Build Prisma where clause
  const where: Prisma.ProductWhereInput = {
    active: true,
    archived: false,
  };

  if (categorie) {
    where.category = { slug: categorie };
  }

  // Variant-level conditions (length, color, price)
  const variantConditions: Prisma.ProductVariantWhereInput = {};
  if (longueur) {
    variantConditions.length = longueur;
  }
  if (couleur) {
    variantConditions.color = couleur;
  }
  if (maxPriceInCents && !isNaN(maxPriceInCents)) {
    variantConditions.priceInCents = { lte: maxPriceInCents };
  }

  if (Object.keys(variantConditions).length > 0) {
    where.variants = { some: variantConditions };
  }

  // Fetch products with relations
  const [productsRaw, categoriesRaw, allVariants] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
        variants: { orderBy: { priceInCents: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
    }),
    prisma.productVariant.findMany({
      select: { length: true, color: true },
    }),
  ]);

  // Extract distinct lengths & colors for filter pills
  const availableLengths = Array.from(
    new Set(allVariants.map((v) => v.length).filter(Boolean))
  ) as string[];
  availableLengths.sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));

  const availableColors = Array.from(
    new Set(allVariants.map((v) => v.color).filter(Boolean))
  ) as string[];
  availableColors.sort((a, b) => a.localeCompare(b, "fr"));

  // Sort products in-memory for price ascending/descending
  const products = [...productsRaw];
  if (tri === "price_asc") {
    products.sort((a, b) => {
      const minA = a.variants[0]?.priceInCents ?? 0;
      const minB = b.variants[0]?.priceInCents ?? 0;
      return minA - minB;
    });
  } else if (tri === "price_desc") {
    products.sort((a, b) => {
      const maxA = Math.max(...a.variants.map((v) => v.priceInCents), 0);
      const maxB = Math.max(...b.variants.map((v) => v.priceInCents), 0);
      return maxB - maxA;
    });
  }

  const currentCategory = categoriesRaw.find((c) => c.slug === categorie);

  return (
    <>
      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="mb-6 text-xs text-muted">
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <Link href="/" className="hover:text-gold transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/produits" className="hover:text-gold transition-colors">
              Catalogue
            </Link>
          </li>
          {currentCategory && (
            <>
              <li aria-hidden="true">/</li>
              <li className="text-charcoal font-medium" aria-current="page">
                {currentCategory.name}
              </li>
            </>
          )}
        </ol>
      </nav>

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border mb-8">
        <div>
          <span className="text-xs font-semibold tracking-widest uppercase text-gold">
            Boutique en ligne
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-brown mt-1">
            {currentCategory ? currentCategory.name : "Tous nos produits"}
          </h1>
          <p className="text-sm text-muted mt-1.5">
            {products.length} référence{products.length > 1 ? "s" : ""} disponible{products.length > 1 ? "s" : ""}
          </p>
        </div>

        {/* Desktop Sort */}
        <div className="hidden lg:flex items-center gap-3">
          <label htmlFor="desktop-sort" className="text-xs text-muted uppercase tracking-wider font-semibold">
            Trier par :
          </label>
          <form method="GET">
            {categorie && <input type="hidden" name="categorie" value={categorie} />}
            {longueur && <input type="hidden" name="longueur" value={longueur} />}
            {couleur && <input type="hidden" name="couleur" value={couleur} />}
            {prixMax && <input type="hidden" name="prixMax" value={prixMax} />}
            <select
              id="desktop-sort"
              name="tri"
              defaultValue={tri || "recent"}
              className="text-sm font-medium text-brown bg-surface border border-border rounded-md px-3 py-2 focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="recent">Nouveautés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </form>
        </div>
      </div>

      {/* Layout with Sidebar & Products Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <ProductFilters
          categories={categoriesRaw.map((c) => ({
            slug: c.slug,
            name: c.name,
            count: c._count.products,
          }))}
          availableLengths={availableLengths}
          availableColors={availableColors}
          selectedCategory={categorie}
          selectedLength={longueur}
          selectedColor={couleur}
          selectedSort={tri}
          selectedMaxPrice={prixMax ? Number(prixMax) : undefined}
        />

        {/* Products Grid */}
        <div className="flex-1 w-full">
          {products.length === 0 ? (
            <div className="card p-12 text-center bg-surface border-dashed border-2 border-border/80">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-beige flex items-center justify-center text-gold-dark">
                <SearchIcon className="w-7 h-7" />
              </div>
              <h2 className="font-heading text-xl font-bold text-brown mb-2">
                Aucun produit trouvé
              </h2>
              <p className="text-sm text-muted max-w-md mx-auto mb-6">
                Aucun article ne correspond à votre sélection de critères. Essayez d&apos;élargir vos filtres ou réinitialisez la recherche.
              </p>
              <Link href="/produits" className="btn-primary text-sm">
                Réinitialiser les filtres
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <Suspense fallback={<CatalogueSkeleton />}>
        <CatalogueContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
