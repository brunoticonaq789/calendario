import { prisma } from "@/lib/prisma";

/**
 * Base repository for the `users` entity.
 * Queries and transactions are implemented in Phase C.
 */
export const userModel = {
  delegate: prisma.user,
};
