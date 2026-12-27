import { prisma } from "@/lib/prisma";

/**
 * Base repository for the `orders` entity.
 * Idempotent Hotmart order persistence is implemented in Phase C.
 */
export const orderModel = {
  delegate: prisma.order,
};
