import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  IsoDateString,
  LifeArea,
  Locale,
  PaperSize,
  ThemeConfig,
  WeekStart,
} from "@/models/schemas/common.schema";
import type {
  CreateGoalInput,
  GoalKind,
  HabitRuleConfig,
} from "@/models/schemas/goal.schema";
import { dbDateToIsoDate, goalModel } from "./goal.model";
import type { DbClient } from "./user.model";

export interface CalendarGoalDTO {
  id: string;
  area: LifeArea;
  title: string;
  kind: GoalKind;
  start_date: IsoDateString | null;
  end_date: IsoDateString | null;
  rule_config: HabitRuleConfig | null;
}

export interface CalendarWithGoalsRecord {
  id: string;
  user_id: string | null;
  draft_token: string;
  display_name: string;
  locale: Locale;
  paper_size: PaperSize;
  week_start: WeekStart;
  theme_config: ThemeConfig;
  is_premium: boolean;
  created_at: Date;
  goals: CalendarGoalDTO[];
}

function mapCalendarRecord(row: {
  id: string;
  user_id: string | null;
  draft_token: string;
  display_name: string;
  locale: string;
  paper_size: string;
  week_start: string;
  theme_config: Prisma.JsonValue;
  is_premium: boolean;
  created_at: Date;
  goals?: Array<{
    id: string;
    area: string;
    title: string;
    kind: string;
    start_date: Date | null;
    end_date: Date | null;
    rule_config: Prisma.JsonValue | null;
  }>;
}): CalendarWithGoalsRecord {
  return {
    id: row.id,
    user_id: row.user_id,
    draft_token: row.draft_token,
    display_name: row.display_name,
    locale: row.locale as Locale,
    paper_size: row.paper_size as PaperSize,
    week_start: row.week_start as WeekStart,
    theme_config: (row.theme_config ?? {
      paletteId: "esmeralda_editorial",
      showWeekNumbers: false,
    }) as unknown as ThemeConfig,
    is_premium: row.is_premium,
    created_at: row.created_at,
    goals: (row.goals ?? []).map((g) => ({
      id: g.id,
      area: g.area as LifeArea,
      title: g.title,
      kind: g.kind as GoalKind,
      start_date: dbDateToIsoDate(g.start_date),
      end_date: dbDateToIsoDate(g.end_date),
      rule_config: (g.rule_config ?? null) as HabitRuleConfig | null,
    })),
  };
}

export const calendarModel = {
  async runInTransaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>
  ): Promise<T> {
    return prisma.$transaction((tx) => fn(tx));
  },

  async createWithGoals(
    input: {
      draft_token: string;
      display_name: string;
      locale: Locale;
      paper_size: PaperSize;
      week_start: WeekStart;
      theme_config: ThemeConfig;
      goals: readonly CreateGoalInput[];
    },
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord> {
    const created = await db.calendar.create({
      data: {
        user_id: null,
        draft_token: input.draft_token,
        display_name: input.display_name,
        locale: input.locale,
        paper_size: input.paper_size,
        week_start: input.week_start,
        theme_config: input.theme_config as unknown as Prisma.InputJsonValue,
        is_premium: false,
      },
    });

    if (input.goals.length > 0) {
      await goalModel.replaceForCalendar(created.id, input.goals, db);
    }

    const withGoals = await db.calendar.findUniqueOrThrow({
      where: { id: created.id },
      include: { goals: { orderBy: { created_at: "asc" } } },
    });
    return mapCalendarRecord(withGoals);
  },

  async findByIdWithGoals(
    id: string,
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord | null> {
    const row = await db.calendar.findUnique({
      where: { id },
      include: { goals: { orderBy: { created_at: "asc" } } },
    });
    return row ? mapCalendarRecord(row) : null;
  },

  async findById(
    id: string,
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord | null> {
    const row = await db.calendar.findUnique({ where: { id } });
    return row ? mapCalendarRecord(row) : null;
  },

  async findByDraftToken(
    draftToken: string,
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord | null> {
    const row = await db.calendar.findUnique({
      where: { draft_token: draftToken },
    });
    return row ? mapCalendarRecord(row) : null;
  },

  async updateWithGoals(
    id: string,
    data: {
      user_id?: string | null;
      display_name?: string;
      locale?: Locale;
      paper_size?: PaperSize;
      week_start?: WeekStart;
      theme_config?: ThemeConfig;
      goals?: readonly CreateGoalInput[];
    },
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord> {
    await db.calendar.update({
      where: { id },
      data: {
        ...(data.user_id !== undefined ? { user_id: data.user_id } : {}),
        ...(data.display_name !== undefined
          ? { display_name: data.display_name }
          : {}),
        ...(data.locale !== undefined ? { locale: data.locale } : {}),
        ...(data.paper_size !== undefined
          ? { paper_size: data.paper_size }
          : {}),
        ...(data.week_start !== undefined
          ? { week_start: data.week_start }
          : {}),
        ...(data.theme_config !== undefined
          ? {
              theme_config:
                data.theme_config as unknown as Prisma.InputJsonValue,
            }
          : {}),
      },
    });

    if (data.goals !== undefined) {
      await goalModel.replaceForCalendar(id, data.goals, db);
    }

    const updated = await db.calendar.findUniqueOrThrow({
      where: { id },
      include: { goals: { orderBy: { created_at: "asc" } } },
    });
    return mapCalendarRecord(updated);
  },

  async setPremiumByDraftToken(
    draftToken: string,
    input: { user_id?: string; is_premium: boolean },
    db: DbClient = prisma
  ): Promise<CalendarWithGoalsRecord | null> {
    const existing = await db.calendar.findUnique({
      where: { draft_token: draftToken },
    });
    if (!existing) {
      return null;
    }

    const updated = await db.calendar.update({
      where: { id: existing.id },
      data: {
        is_premium: input.is_premium,
        ...(input.user_id ? { user_id: input.user_id } : {}),
      },
    });
    return mapCalendarRecord(updated);
  },

  async revokePremiumByUserId(
    userId: string,
    db: DbClient = prisma
  ): Promise<number> {
    const result = await db.calendar.updateMany({
      where: { user_id: userId, is_premium: true },
      data: { is_premium: false },
    });
    return result.count;
  },
};
