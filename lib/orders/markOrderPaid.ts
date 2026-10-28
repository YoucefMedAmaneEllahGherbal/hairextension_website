import { prisma } from "../prisma";
import { OrderStatus } from "@prisma/client";
import { generateReceiptPdf } from "../pdf/receipt";
import {
  sendCustomerConfirmation,
  sendOwnerNotification,
  OrderEmailPayload,
} from "../emails";

export interface MarkOrderPaidParams {
  orderId: string;
  paymentIntentId: string | null;
}

/**
 * Idempotently and atomically marks an order as PAYEE, records paidAt & paymentIntentId,
 * performs conditional stock decrements (ensuring stock is never negative), flags needsAttention
 * if any item had insufficient stock, and sends transactional emails with PDF receipts once.
 */
export async function markOrderPaid({
  orderId,
  paymentIntentId,
}: MarkOrderPaidParams) {
  // 1. Check existing order state
  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!existingOrder) {
    console.warn(`[MARK_ORDER_PAID] Order not found: ${orderId}`);
    return null;
  }

  // 2. Atomic Database Transaction: Status transition & conditional inventory decrement
  let wonTransitionRace = false;

  const order = await prisma.$transaction(async (tx) => {
    // Atomic state transition: exactly one transaction will match and return count === 1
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

    // If another concurrent execution already transitioned the order, retrieve current state
    if (transitionResult.count === 0) {
      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { items: true },
      });
    }

    wonTransitionRace = true;

    const orderWithItems = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });

    let hasStockShortage = false;

    // Atomic and conditional stock decrement: never read-then-write
    for (const item of orderWithItems.items) {
      const stockResult = await tx.productVariant.updateMany({
        where: {
          id: item.variantId,
          stock: {
            gte: item.quantity,
          },
        },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });

      if (stockResult.count === 0) {
        hasStockShortage = true;
      }
    }

    // Flag needsAttention if any items had insufficient stock
    if (hasStockShortage) {
      return tx.order.update({
        where: { id: orderId },
        data: { needsAttention: true },
        include: { items: true },
      });
    }

    return orderWithItems;
  });

  // 3. Email dispatch with PDF receipt (Runs AFTER transaction, claiming send atomically)
  const claimResult = await prisma.order.updateMany({
    where: {
      id: order.id,
      emailsSentAt: null,
    },
    data: {
      emailsSentAt: new Date(),
    },
  });

  if (claimResult.count === 1) {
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

      // Generate PDF receipt
      const pdfBuffer = await generateReceiptPdf(emailPayload);

      // Send customer confirmation & owner notification
      const [customerResult, ownerResult] = await Promise.all([
        sendCustomerConfirmation(emailPayload, pdfBuffer),
        sendOwnerNotification(emailPayload, pdfBuffer),
      ]);

      if (!customerResult.success && !ownerResult.success) {
        // If sending fails, reset emailsSentAt to null and log the error
        await prisma.order.update({
          where: { id: order.id },
          data: { emailsSentAt: null },
        });
        console.error(
          `[MARK_ORDER_PAID] Failed to dispatch both customer and owner emails for order ${order.orderNumber}. Reset emailsSentAt to null.`
        );
      } else {
        console.log(
          `[MARK_ORDER_PAID] Emails successfully dispatched for order ${order.orderNumber}`
        );
      }
    } catch (emailErr: unknown) {
      // If sending fails, reset emailsSentAt to null and log the error
      await prisma.order.update({
        where: { id: order.id },
        data: { emailsSentAt: null },
      });
      console.error(
        `[MARK_ORDER_PAID] Failed to send emails for order ${order.orderNumber}:`,
        emailErr instanceof Error ? emailErr.message : String(emailErr)
      );
    }
  } else {
    console.log(
      `[MARK_ORDER_PAID] Emails already sent or claimed for order ${order.orderNumber}. Skipping duplicate email dispatch.`
    );
  }

  if (wonTransitionRace) {
    console.log(
      `[MARK_ORDER_PAID] Order ${order.orderNumber} successfully marked as PAYEE.`
    );
  }

  return order;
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
    console.log(`[ORDER CANCELLATION] Order ${orderId} marked as ANNULEE.`);
  }

  return prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, status: true, orderNumber: true },
  });
}
