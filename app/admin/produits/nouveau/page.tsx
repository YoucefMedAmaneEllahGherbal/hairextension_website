import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth/admin";
import ProductEditor from "../ProductEditor";

export const metadata = {
  title: "Créer un produit | Administration",
  robots: { index: false, follow: false },
};

export default async function NewProductPage() {
  await requireAdminSession();

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return <ProductEditor categories={categories} />;
}
