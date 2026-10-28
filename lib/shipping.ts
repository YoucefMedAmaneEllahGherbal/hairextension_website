/**
 * Single source of truth for shipping calculation across cart UI, checkout, and server.
 */

export const FREE_SHIPPING_THRESHOLD_CENTS = 15000; // 150,00 € (offert au-delà)
export const STANDARD_SHIPPING_CENTS = 490; // 4,90 € (Colissimo suivi France métropolitaine)

/**
 * Calculates shipping cost in cents based on the items subtotal.
 */
export function calculateShippingInCents(subtotalInCents: number): number {
  if (subtotalInCents <= 0) return 0;
  return subtotalInCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_CENTS;
}
