"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth/admin";
import {
  updateOrderStatus,
  setOrderNeedsAttention,
  updateOrderOwnerNote,
  retryCustomerConfirmationEmail,
} from "@/lib/orders/admin-order-service";

export async function updateStatusAction(orderId: string, formData: FormData) {
  await requireAdminSession();

  const nextStatus = formData.get("nextStatus") as OrderStatus;
  const carrier = (formData.get("carrier") as string) || null;
  const trackingNumber = (formData.get("trackingNumber") as string) || null;
  const historyNote = (formData.get("historyNote") as string) || null;

  if (!nextStatus) {
    return { error: "Statut manquant." };
  }

  const result = await updateOrderStatus({
    orderId,
    nextStatus,
    carrier,
    trackingNumber,
    historyNote,
  });

  if (!result.success) {
    return { error: result.error };
  }

  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath("/admin/commandes");
  revalidatePath("/admin");
  return { success: true };
}

export async function toggleNeedsAttentionAction(orderId: string, currentVal: boolean) {
  await requireAdminSession();

  await setOrderNeedsAttention(orderId, !currentVal);
  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath("/admin/commandes");
  revalidatePath("/admin");
  return { success: true };
}

export async function saveOwnerNoteAction(
  orderId: string,
  _prevState: unknown,
  formData: FormData
) {
  await requireAdminSession();

  const ownerNote = (formData.get("ownerNote") as string) || "";
  await updateOrderOwnerNote(orderId, ownerNote);
  revalidatePath(`/admin/commandes/${orderId}`);
  return { success: true };
}

export async function resendCustomerEmailAction(orderId: string) {
  await requireAdminSession();

  const result = await retryCustomerConfirmationEmail(orderId);
  if (!result.success) {
    return { error: result.error };
  }

  revalidatePath(`/admin/commandes/${orderId}`);
  return { success: true };
}
