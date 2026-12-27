import { prisma } from "@/lib/prisma";

/**
 * Base repository for the `calendars` entity.
 * Draft-token scoped CRUD operations are implemented in Phase C.
 */
export const calendarModel = {
  delegate: prisma.calendar,
};
