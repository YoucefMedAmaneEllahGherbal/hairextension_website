"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth/admin";
import {
  toggleProductActive,
  deleteOrArchiveProduct,
  createProduct,
  updateProduct,
  ProductFormData,
  productFormSchema,
} from "@/lib/products/admin-product-service";

export async function toggleProductActiveAction(productId: string) {
  await requireAdminSession();
  await toggleProductActive(productId);
  revalidatePath("/admin/produits");
  return { success: true };
}

export async function deleteProductAction(productId: string) {
  await requireAdminSession();
  const result = await deleteOrArchiveProduct(productId);
  revalidatePath("/admin/produits");
  return result;
}

export async function saveProductAction(
  productId: string | null,
  data: ProductFormData
) {
  await requireAdminSession();

  try {
    const validated = productFormSchema.parse(data);

    let product;
    if (productId) {
      product = await updateProduct(productId, validated);
    } else {
      product = await createProduct(validated);
    }

    revalidatePath("/admin/produits");
    revalidatePath("/admin");
    return { success: true, product };
  } catch (err: unknown) {
    console.error("[SAVE PRODUCT ERROR]", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Erreur de validation ou de sauvegarde.",
    };
  }
}
