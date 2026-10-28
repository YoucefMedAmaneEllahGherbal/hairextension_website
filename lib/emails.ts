/**
 * Transactional email service hooks (Phase 4).
 * These functions are called by the Stripe webhook upon successful payment confirmation.
 */

export interface OrderEmailData {
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: {
    address: string;
    addressLine2?: string | null;
    postalCode: string;
    city: string;
    country: string;
  };
  items: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
    priceInCents: number;
  }>;
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
}

/**
 * TODO [Phase 4]: Send order confirmation email to the customer with full order summary and tracking details.
 */
export async function sendCustomerConfirmation(
  order: OrderEmailData
): Promise<void> {
  // TODO: Phase 4 Resend implementation
  console.log(
    `[EMAIL HOOK TODO] sendCustomerConfirmation triggered for order ${order.orderNumber} (${order.customerEmail})`
  );
}

/**
 * TODO [Phase 4]: Send new order notification to the shop owner with customer info, order items, and shipping address.
 */
export async function sendOwnerNotification(
  order: OrderEmailData
): Promise<void> {
  // TODO: Phase 4 Resend implementation
  console.log(
    `[EMAIL HOOK TODO] sendOwnerNotification triggered for order ${order.orderNumber} (Total: ${order.totalInCents} cents)`
  );
}
