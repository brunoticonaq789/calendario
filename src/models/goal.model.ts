import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CreateGoalInput } from "@/models/schemas/goal.schema";
import type { DbClient } from "./user.model";

/**
 * Converts a strict YYYY-MM-DD calendar date string to a Postgres @db.Date value.
 * Used strictly at the Prisma persistence boundary.
 */
export function isoDateToDbDate(
  iso: string | null | undefined
): Date | null {
  if (!iso) return null;
  return new Date(`${iso}T00:00:00.000Z`);
}

/**
 * Converts a Postgres @db.Date value back to a pure YYYY-MM-DD string.
 */
export function dbDateToIsoDate(date: Date | null): string | null {
  if (!date) return null;
  return date.toISOString().slice(0, 10);
}

export const goalModel = {
  async replaceForCalendar(
    calendarId: string,
    goals: readonly CreateGoalInput[],
    db: DbClient = prisma
  ): Promise<void> {
    await db.goal.deleteMany({
      where: { calendar_id: calendarId },
    });

    if (goals.length === 0) {
      return;
    }

    await db.goal.createMany({
      data: goals.map((goal) => ({
        calendar_id: calendarId,
        area: goal.area,
        title: goal.title,
        kind: goal.kind,
        start_date: isoDateToDbDate(goal.start_date),
        end_date: isoDateToDbDate(goal.end_date),
        rule_config: goal.rule_config
          ? (goal.rule_config as Prisma.InputJsonValue)
          : Prisma.JsonNull,
      })),
    });
  },
};
