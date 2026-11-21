import { prisma } from "../prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { slugify } from "../utils";

export const variantSchema = z.object({
  id: z.string().optional(),
  length: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  priceInCents: z.number().int().min(0, "Le prix doit être positif"),
  stock: z.number().int().min(0, "Le stock ne peut pas être négatif"),
  sku: z.string().nullable().optional(),
  active: z.boolean().default(true),
});

export const imageSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1, "L'URL de l'image est requise"),
  alt: z.string().default(""),
  position: z.number().int().default(0),
});

export const productFormSchema = z.object({
  name: z.string().min(2, "Le nom doit comporter au moins 2 caractères"),
  slug: z.string().optional(),
  description: z.string().min(5, "La description est requise"),
  categoryId: z.string().min(1, "La catégorie est obligatoire"),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
  variants: z.array(variantSchema).min(1, "Au moins une variante est requise"),
  images: z.array(imageSchema).default([]),
});

export type ProductFormData = z.infer<typeof productFormSchema>;

/**
 * Revalidates public pages after catalog updates
 */
export function revalidatePublicCatalog(slug?: string) {
  try {
    revalidatePath("/", "page");
    revalidatePath("/produits", "page");
    if (slug) {
      revalidatePath(`/produits/${slug}`, "page");
    }
  } catch (err) {
    console.warn("[REVALIDATION] Error revalidating cache:", err);
  }
}

/**
 * Ensures a slug is unique by appending -2, -3 if needed
 */
async function generateUniqueSlug(
  baseName: string,
  currentProductId?: string
): Promise<string> {
  const baseSlug = slugify(baseName) || "produit";
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!existing || existing.id === currentProductId) {
      return slug;
    }

    counter++;
    slug = `${baseSlug}-${counter}`;
  }
}

/**
 * Creates a new product with variants and images
 */
export async function createProduct(data: ProductFormData) {
  const validated = productFormSchema.parse(data);
  const slug = await generateUniqueSlug(validated.slug || validated.name);

  const product = await prisma.$transaction(async (tx) => {
    return tx.product.create({
      data: {
        name: validated.name.trim(),
        slug,
        description: validated.description.trim(),
        categoryId: validated.categoryId,
        active: validated.active,
        featured: validated.featured,
        images: {
          create: validated.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt || validated.name,
            position: img.position ?? idx,
          })),
        },
        variants: {
          create: validated.variants.map((v) => ({
            length: v.length?.trim() || null,
            color: v.color?.trim() || null,
            priceInCents: v.priceInCents,
            stock: v.stock,
            sku: v.sku?.trim() || null,
            active: v.active ?? true,
          })),
        },
      },
      include: {
        images: true,
        variants: true,
        category: true,
      },
    });
  });

  revalidatePublicCatalog(product.slug);
  return product;
}

/**
 * Updates an existing product, updating/adding/removing variants and images
 */
export async function updateProduct(productId: string, data: ProductFormData) {
  const validated = productFormSchema.parse(data);

  const existing = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    include: { variants: true, images: true },
  });

  const slug = await generateUniqueSlug(
    validated.slug || validated.name,
    productId
  );

  const product = await prisma.$transaction(async (tx) => {
    // 1. Update basic product info
    await tx.product.update({
      where: { id: productId },
      data: {
        name: validated.name.trim(),
        slug,
        description: validated.description.trim(),
        categoryId: validated.categoryId,
        active: validated.active,
        featured: validated.featured,
      },
    });

    // 2. Sync Images
    await tx.productImage.deleteMany({
      where: { productId },
    });
    if (validated.images.length > 0) {
      await tx.productImage.createMany({
        data: validated.images.map((img, idx) => ({
          productId,
          url: img.url,
          alt: img.alt || validated.name,
          position: img.position ?? idx,
        })),
      });
    }

    // 3. Sync Variants
    const incomingVariantIds = validated.variants
      .map((v) => v.id)
      .filter(Boolean) as string[];

    // Delete variants that were removed and NOT ordered
    const variantsToDelete = existing.variants.filter(
      (v) => !incomingVariantIds.includes(v.id)
    );

    for (const v of variantsToDelete) {
      const orderCount = await tx.orderItem.count({
        where: { variantId: v.id },
      });
      if (orderCount > 0) {
        // Soft-disable ordered variant instead of deleting
        await tx.productVariant.update({
          where: { id: v.id },
          data: { active: false, stock: 0 },
        });
      } else {
        await tx.productVariant.delete({
          where: { id: v.id },
        });
      }
    }

    // Upsert remaining/new variants
    for (const v of validated.variants) {
      if (v.id) {
        await tx.productVariant.update({
          where: { id: v.id },
          data: {
            length: v.length?.trim() || null,
            color: v.color?.trim() || null,
            priceInCents: v.priceInCents,
            stock: v.stock,
            sku: v.sku?.trim() || null,
            active: v.active ?? true,
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId,
            length: v.length?.trim() || null,
            color: v.color?.trim() || null,
            priceInCents: v.priceInCents,
            stock: v.stock,
            sku: v.sku?.trim() || null,
            active: v.active ?? true,
          },
        });
      }
    }

    return tx.product.findUniqueOrThrow({
      where: { id: productId },
      include: {
        images: { orderBy: { position: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
        category: true,
      },
    });
  });

  revalidatePublicCatalog(existing.slug);
  if (existing.slug !== product.slug) {
    revalidatePublicCatalog(product.slug);
  }

  return product;
}

/**
 * Toggles product active state
 */
export async function toggleProductActive(productId: string) {
  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    select: { active: true, slug: true },
  });

  const updated = await prisma.product.update({
    where: { id: productId },
    data: { active: !product.active },
  });

  revalidatePublicCatalog(product.slug);
  return updated;
}

/**
 * Deletes a product or soft-deletes (archives) if referenced in existing orders
 */
export async function deleteOrArchiveProduct(productId: string): Promise<{
  action: "deleted" | "archived";
  message: string;
}> {
  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    include: { variants: true },
  });

  const variantIds = product.variants.map((v) => v.id);

  // Check if any variant appears in OrderItem
  const orderCount = await prisma.orderItem.count({
    where: { variantId: { in: variantIds } },
  });

  if (orderCount > 0) {
    // Soft-delete: mark as archived and inactive to preserve historical order data
    await prisma.product.update({
      where: { id: productId },
      data: { archived: true, active: false },
    });
    revalidatePublicCatalog(product.slug);
    return {
      action: "archived",
      message:
        "Ce produit est lié à des commandes existantes. Il a été archivé et retiré de la boutique pour préserver l'historique.",
    };
  }

  // No orders reference this product -> safe to hard-delete
  await prisma.product.delete({
    where: { id: productId },
  });
  revalidatePublicCatalog(product.slug);
  return {
    action: "deleted",
    message: "Le produit a été définitivement supprimé.",
  };
}
