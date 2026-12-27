import { prisma } from "@/lib/prisma";

/**
 * Base repository for the `goals` entity.
 * Calendar-scoped goal persistence is implemented in Phase C.
 */
export const goalModel = {
  delegate: prisma.goal,
};
