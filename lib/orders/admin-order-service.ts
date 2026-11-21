import { prisma } from "../prisma";
import { OrderStatus } from "@prisma/client";
import {
  sendShippingConfirmation,
  sendCustomerConfirmation,
  OrderEmailPayload,
} from "../emails";
import { generateReceiptPdf } from "../pdf/receipt";

// Allowed status transition map
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  EN_ATTENTE_PAIEMENT: [OrderStatus.PAYEE, OrderStatus.ANNULEE],
  PAYEE: [OrderStatus.EN_PREPARATION, OrderStatus.ANNULEE],
  EN_PREPARATION: [OrderStatus.EXPEDIEE, OrderStatus.ANNULEE],
  EXPEDIEE: [OrderStatus.LIVREE],
  LIVREE: [],
  ANNULEE: [],
};

export interface UpdateOrderStatusParams {
  orderId: string;
  nextStatus: OrderStatus;
  carrier?: string | null;
  trackingNumber?: string | null;
  historyNote?: string | null;
}

/**
 * Validates and transitions an order to a new status, logging to OrderStatusHistory,
 * and dispatching the shipping email if transitioning to EXPEDIEE.
 */
export async function updateOrderStatus({
  orderId,
  nextStatus,
  carrier,
  trackingNumber,
  historyNote,
}: UpdateOrderStatusParams): Promise<{ success: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    return { success: false, error: "Commande introuvable" };
  }

  // Check valid transition
  const allowed = ALLOWED_TRANSITIONS[order.status];
  if (!allowed || !allowed.includes(nextStatus)) {
    return {
      success: false,
      error: `Transition non autorisée de ${order.status} vers ${nextStatus}`,
    };
  }

  // Update order and log history in transaction
  const updatedOrder = await prisma.$transaction(async (tx) => {
    const updateData: {
      status: OrderStatus;
      carrier?: string | null;
      trackingNumber?: string | null;
      shippedAt?: Date | null;
    } = {
      status: nextStatus,
    };

    if (nextStatus === OrderStatus.EXPEDIEE) {
      if (carrier !== undefined) updateData.carrier = carrier?.trim() || null;
      if (trackingNumber !== undefined)
        updateData.trackingNumber = trackingNumber?.trim() || null;
      updateData.shippedAt = new Date();
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: updateData,
      include: { items: true },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: nextStatus,
        note:
          historyNote ||
          (nextStatus === OrderStatus.EXPEDIEE && trackingNumber
            ? `Expédiée par ${carrier || "Colissimo"} - N° suivi : ${trackingNumber}`
            : null),
      },
    });

    return updated;
  });

  // If transitioning to EXPEDIEE, atomically claim and send shipping confirmation
  if (nextStatus === OrderStatus.EXPEDIEE) {
    const claim = await prisma.order.updateMany({
      where: {
        id: orderId,
        shippingEmailSentAt: null,
      },
      data: {
        shippingEmailSentAt: new Date(),
      },
    });

    if (claim.count === 1) {
      try {
        const sendResult = await sendShippingConfirmation({
          orderNumber: updatedOrder.orderNumber,
          firstName: updatedOrder.firstName,
          lastName: updatedOrder.lastName,
          email: updatedOrder.email,
          carrier: updatedOrder.carrier,
          trackingNumber: updatedOrder.trackingNumber,
          address: updatedOrder.address,
          addressLine2: updatedOrder.addressLine2,
          postalCode: updatedOrder.postalCode,
          city: updatedOrder.city,
          items: updatedOrder.items.map((i) => ({
            productName: i.productName,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
          })),
        });

        if (!sendResult.success) {
          // Reset atomic claim on failure so it can be retried
          await prisma.order.update({
            where: { id: orderId },
            data: { shippingEmailSentAt: null },
          });
          console.error(
            `[ADMIN ORDER] Shipping email failed for order ${updatedOrder.orderNumber}: ${sendResult.error}`
          );
        }
      } catch (err: unknown) {
        await prisma.order.update({
          where: { id: orderId },
          data: { shippingEmailSentAt: null },
        });
        console.error(
          `[ADMIN ORDER] Exception sending shipping email for order ${updatedOrder.orderNumber}:`,
          err
        );
      }
    }
  }

  return { success: true };
}

/**
 * Toggles or sets needsAttention on an order
 */
export async function setOrderNeedsAttention(
  orderId: string,
  needsAttention: boolean
): Promise<{ success: boolean }> {
  await prisma.order.update({
    where: { id: orderId },
    data: { needsAttention },
  });
  return { success: true };
}

/**
 * Updates the internal owner note
 */
export async function updateOrderOwnerNote(
  orderId: string,
  ownerNote: string | null
): Promise<{ success: boolean }> {
  await prisma.order.update({
    where: { id: orderId },
    data: { ownerNote: ownerNote?.trim() || null },
  });
  return { success: true };
}

/**
 * Retries sending the customer confirmation email with PDF receipt
 */
export async function retryCustomerConfirmationEmail(
  orderId: string
): Promise<{ success: boolean; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    return { success: false, error: "Commande introuvable" };
  }

  // Atomically claim send
  const claim = await prisma.order.updateMany({
    where: {
      id: orderId,
      emailsSentAt: null,
    },
    data: {
      emailsSentAt: new Date(),
    },
  });

  if (claim.count === 0) {
    // If it was already sent, user specifically asked to retry sending it from the admin button.
    // Update emailsSentAt to now to mark the new attempt.
    await prisma.order.update({
      where: { id: orderId },
      data: { emailsSentAt: new Date() },
    });
  }

  try {
    const emailPayload: OrderEmailPayload = {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paidAt: order.paidAt,
      firstName: order.firstName,
      lastName: order.lastName,
      email: order.email,
      phone: order.phone,
      address: order.address,
      addressLine2: order.addressLine2,
      postalCode: order.postalCode,
      city: order.city,
      country: order.country,
      note: order.note,
      needsAttention: order.needsAttention,
      subtotalInCents: order.subtotalInCents,
      shippingInCents: order.shippingInCents,
      totalInCents: order.totalInCents,
      items: order.items.map((i) => ({
        productName: i.productName,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        priceInCents: i.priceInCents,
      })),
    };

    const pdfBuffer = await generateReceiptPdf(emailPayload);
    const result = await sendCustomerConfirmation(emailPayload, pdfBuffer);

    if (!result.success) {
      await prisma.order.update({
        where: { id: orderId },
        data: { emailsSentAt: null },
      });
      return { success: false, error: result.error || "Échec d'envoi de l'email" };
    }

    return { success: true };
  } catch (err: unknown) {
    await prisma.order.update({
      where: { id: orderId },
      data: { emailsSentAt: null },
    });
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
