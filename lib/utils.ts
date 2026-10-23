/**
 * Format a price (in centimes) as French euros.
 * e.g. 9990 → "99,90 €"
 */
export function formatPrice(priceInCents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(priceInCents / 100);
}

/**
 * Format a date in French long format.
 * e.g. new Date() → "23 octobre 2024"
 */
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

/**
 * Format a date with time in French format.
 * e.g. "23 octobre 2024 à 14:30"
 */
export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

/**
 * Generate a human-readable order number.
 * e.g. "HS-2024-00042"
 */
export function generateOrderNumber(count: number): string {
  const year = new Date().getFullYear();
  const padded = String(count).padStart(5, "0");
  return `HS-${year}-${padded}`;
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 15000; // 150,00 €
export const STANDARD_SHIPPING_CENTS = 490; // 4,90 €

/**
 * Compute shipping cost in cents.
 * Free above 150,00 €.
 */
export function getShippingCostInCents(subtotalInCents: number): number {
  if (subtotalInCents <= 0) return 0;
  return subtotalInCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_CENTS;
}

/**
 * Slugify a string for URLs.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
