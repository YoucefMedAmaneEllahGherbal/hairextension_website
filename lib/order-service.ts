import { prisma } from "./prisma";
import { OrderStatus } from "@prisma/client";
import {
  sendCustomerConfirmation,
  sendOwnerNotification,
  OrderEmailData,
} from "./emails";

/**
 * Idempotently and concurrently marks an order as paid, decrements stock,
 * records paidAt, flags needsAttention if stock was depleted, and triggers email hooks.
 *
 * Concurrency Safety:
 * Uses an atomic conditional update (`updateMany` with `status: EN_ATTENTE_PAIEMENT`)
 * inside the database transaction. If multiple concurrent requests (e.g. success page
 * redirect and Stripe webhook) arrive simultaneously, exactly one transaction will
 * transition the status (count === 1) and decrement stock. Concurrent or duplicate
 * calls will get count === 0, immediately skip stock decrement, and return the paid order.
 */
export async function confirmOrderPayment({
  orderId,
  paymentIntentId,
}: {
  orderId: string;
  paymentIntentId: string | null;
}) {
  // Fast-path idempotency check for sequential duplicate calls
  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!existingOrder) {
    console.warn(`[ORDER CONFIRMATION] Order ${orderId} not found.`);
    return null;
  }

  if (existingOrder.status === OrderStatus.PAYEE) {
    return existingOrder;
  }

  let wasJustMarkedPaid = false;

  const finalOrder = await prisma.$transaction(async (tx) => {
    // 1. Atomic state transition guard: exactly one transaction will match and update count === 1
    const transitionResult = await tx.order.updateMany({
      where: {
        id: orderId,
        status: OrderStatus.EN_ATTENTE_PAIEMENT,
      },
      data: {
        status: OrderStatus.PAYEE,
        stripePaymentIntentId: paymentIntentId,
        paidAt: new Date(),
      },
    });

    // If another concurrent transaction already transitioned this order to PAYEE, exit immediately
    if (transitionResult.count === 0) {
      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { items: true },
      });
    }

    // This transaction won the race and is responsible for inventory decrement and emails
    wasJustMarkedPaid = true;

    const orderWithItems = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });

    let hasInsufficientStock = false;

    // Check available stock
    for (const item of orderWithItems.items) {
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { stock: true },
      });

      if (!variant || variant.stock < item.quantity) {
        hasInsufficientStock = true;
      }
    }

    // Decrement stock for each variant exactly once
    for (const item of orderWithItems.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });
    }

    // Flag needsAttention if any items had insufficient stock
    if (hasInsufficientStock) {
      return tx.order.update({
        where: { id: orderId },
        data: { needsAttention: true },
        include: { items: true },
      });
    }

    return orderWithItems;
  });

  // Trigger transactional email hooks ONLY if this execution transitioned the order
  if (wasJustMarkedPaid && finalOrder) {
    const emailData: OrderEmailData = {
      orderId: finalOrder.id,
      orderNumber: finalOrder.orderNumber,
      customerEmail: finalOrder.email,
      customerName: `${finalOrder.firstName} ${finalOrder.lastName}`,
      customerPhone: finalOrder.phone,
      shippingAddress: {
        address: finalOrder.address,
        addressLine2: finalOrder.addressLine2,
        postalCode: finalOrder.postalCode,
        city: finalOrder.city,
        country: finalOrder.country,
      },
      items: finalOrder.items.map((i) => ({
        productName: i.productName,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        priceInCents: i.priceInCents,
      })),
      subtotalInCents: finalOrder.subtotalInCents,
      shippingInCents: finalOrder.shippingInCents,
      totalInCents: finalOrder.totalInCents,
    };

    Promise.allSettled([
      sendCustomerConfirmation(emailData),
      sendOwnerNotification(emailData),
    ]).catch((e) => console.error("[EMAIL HOOK ERROR]", e));

    console.log(
      `[ORDER CONFIRMATION] Order ${finalOrder.orderNumber} successfully marked as PAYEE.`
    );
  }

  return finalOrder;
}

/**
 * Idempotently cancels an order if it is still pending payment.
 */
export async function cancelPendingOrder(orderId: string) {
  const result = await prisma.order.updateMany({
    where: {
      id: orderId,
      status: OrderStatus.EN_ATTENTE_PAIEMENT,
    },
    data: { status: OrderStatus.ANNULEE },
  });

  if (result.count > 0) {
    console.log(
      `[ORDER CANCELLATION] Order ${orderId} marked as ANNULEE.`
    );
  }

  return prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, orderNumber: true },
  });
}
