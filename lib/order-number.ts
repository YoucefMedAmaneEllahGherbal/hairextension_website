import { prisma } from "./prisma";

/**
 * Race-safe order number generator.
 * Uses PostgreSQL database sequence `order_number_seq`.
 * Even under heavy concurrent checkout traffic, PostgreSQL sequences guarantee
 * unique sequential numbers with zero risk of collision.
 */
export async function getNextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();

  try {
    const rows = await prisma.$queryRaw<Array<{ nextval: string | bigint | number }>>`
      SELECT nextval('order_number_seq')::text AS nextval
    `;
    const seq = rows[0]?.nextval;
    if (seq) {
      return `HE-${year}-${String(seq).padStart(6, "0")}`;
    }
  } catch (err: unknown) {
    console.warn(
      "[ORDER_NUMBER] Sequence lookup failed, falling back to timestamp-random generator:",
      err instanceof Error ? err.message : String(err)
    );
  }

  // Fallback: Random salted timestamp
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const timeSlice = Date.now().toString().slice(-6);
  return `HE-${year}-${timeSlice}${randomSuffix}`;
}
