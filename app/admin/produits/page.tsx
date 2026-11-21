import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import { formatPrice } from "@/lib/utils";
import ProductRowActions from "./ProductRowActions";
import { Prisma } from "@prisma/client";

export const metadata = {
  title: "Catalogue Produits | Administration",
  robots: { index: false, follow: false },
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; showArchived?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;
  const searchQuery = params.q?.trim() || "";
  const showArchived = params.showArchived === "true";

  const where: Prisma.ProductWhereInput = {};

  if (!showArchived) {
    where.archived = false;
  }

  if (searchQuery) {
    where.OR = [
      { name: { contains: searchQuery, mode: "insensitive" } },
      { slug: { contains: searchQuery, mode: "insensitive" } },
      { category: { name: { contains: searchQuery, mode: "insensitive" } } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: { where: { active: true } },
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#ECE7DE] pb-5">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#2C2623]">
            Catalogue & Produits
          </h1>
          <p className="text-sm text-[#7A726D] mt-1">
            Gérez vos extensions, perruques, variantes de teintes et inventaires.
          </p>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="bg-[#C5A265] hover:bg-[#B38F52] text-[#1C1917] font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors shadow-sm self-start sm:self-auto flex items-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Créer un produit</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="card bg-white p-4 rounded-xl border border-[#ECE7DE] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <form method="GET" className="relative flex-1 max-w-md">
          <input type="hidden" name="showArchived" value={showArchived ? "true" : "false"} />
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7A726D]">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Rechercher par nom, catégorie, slug..."
            className="w-full pl-9 pr-4 py-2 bg-[#FAF8F5] border border-[#ECE7DE] rounded-lg text-sm focus:outline-none focus:border-[#C5A265] focus:bg-white"
          />
        </form>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/produits?showArchived=${showArchived ? "false" : "true"}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""}`}
            className="text-xs text-[#7A726D] hover:text-[#2C2623] underline"
          >
            {showArchived ? "Masquer les archivés" : "Afficher les produits archivés"}
          </Link>
        </div>
      </div>

      {/* Products Table */}
      <div className="card bg-white rounded-2xl border border-[#ECE7DE] shadow-sm overflow-hidden">
        {products.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#7A726D]">
            Aucun produit trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] text-xs font-semibold uppercase text-[#7A726D] border-b border-[#ECE7DE]">
                <tr>
                  <th className="py-3.5 px-4 w-16">Visuel</th>
                  <th className="py-3.5 px-4">Produit</th>
                  <th className="py-3.5 px-4">Catégorie</th>
                  <th className="py-3.5 px-4">Prix de base</th>
                  <th className="py-3.5 px-4">Variantes</th>
                  <th className="py-3.5 px-4">Stock total</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7DE]">
                {products.map((product) => {
                  const mainImage = product.images[0]?.url || "/images/placeholder-product.svg";
                  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                  const minPrice = product.variants.length > 0
                    ? Math.min(...product.variants.map((v) => v.priceInCents))
                    : 0;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-[#FAF8F5] transition-colors ${
                        product.archived ? "opacity-60 bg-stone-50" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-lg bg-[#FAF8F5] border border-[#ECE7DE] overflow-hidden relative shrink-0">
                          <Image
                            src={mainImage}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/admin/produits/${product.id}`}
                          className="font-semibold text-xs text-[#2C2623] hover:underline block"
                        >
                          {product.name}
                        </Link>
                        <span className="text-[11px] text-[#7A726D] font-mono">
                          /{product.slug}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#574F49]">
                        {product.category.name}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#2C2623]">
                        {minPrice > 0 ? `Dès ${formatPrice(minPrice)}` : "Non défini"}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#574F49]">
                        {product.variants.length} variantes
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span
                          className={`font-semibold ${
                            totalStock === 0
                              ? "text-red-600 font-bold"
                              : totalStock <= 5
                              ? "text-amber-600 font-bold"
                              : "text-[#2C2623]"
                          }`}
                        >
                          {totalStock} unités
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {product.archived ? (
                          <span className="px-2 py-0.5 rounded text-[11px] bg-stone-200 text-stone-700 font-medium">
                            Archivé
                          </span>
                        ) : product.active ? (
                          <span className="px-2 py-0.5 rounded text-[11px] bg-emerald-100 text-emerald-800 font-medium">
                            En ligne
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] bg-stone-100 text-stone-600 font-medium">
                            Désactivé
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <ProductRowActions
                          productId={product.id}
                          productName={product.name}
                          isActive={product.active}
                          isArchived={product.archived}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
