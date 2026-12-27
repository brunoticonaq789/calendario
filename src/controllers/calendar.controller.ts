import { generateDraftToken, safeEqual } from "@/lib/crypto";
import { getDefaultPaperSize, getDefaultWeekStart } from "@/core/paper-specs";
import {
  calendarModel,
  type CalendarGoalDTO,
} from "@/models/calendar.model";
import { orderModel } from "@/models/order.model";
import {
  createCalendarInputSchema,
  updateCalendarInputSchema,
} from "@/models/schemas/calendar.schema";
import {
  uuidSchema,
  type Locale,
  type PaperSize,
  type ThemeConfig,
  type WeekStart,
} from "@/models/schemas/common.schema";
import { userModel } from "@/models/user.model";

export interface ControllerResult<T> {
  status: number;
  body: T;
}

export interface PublicCalendarDTO {
  id: string;
  display_name: string;
  locale: Locale;
  paper_size: PaperSize;
  week_start: WeekStart;
  theme_config: ThemeConfig;
  is_premium: boolean;
  goals: CalendarGoalDTO[];
}

export interface CalendarStatusDTO {
  is_premium: boolean;
  status: "approved" | "pending";
  updated_at: string;
}

export const calendarController = {
  async createCalendar(
    rawInput: unknown
  ): Promise<
    ControllerResult<
      { id: string; draft_token: string; is_premium: boolean } | { error: string; details?: unknown }
    >
  > {
    const parsed = createCalendarInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          error: "Invalid calendar payload",
          details: parsed.error.flatten(),
        },
      };
    }

    const input = parsed.data;
    const draftToken = input.draft_token ?? generateDraftToken();
    const paperSize = input.paper_size ?? getDefaultPaperSize(input.locale);
    const weekStart = input.week_start ?? getDefaultWeekStart(input.locale);

    const created = await calendarModel.runInTransaction((tx) =>
      calendarModel.createWithGoals(
        {
          draft_token: draftToken,
          display_name: input.display_name,
          locale: input.locale,
          paper_size: paperSize,
          week_start: weekStart,
          theme_config: input.theme_config,
          goals: input.goals ?? [],
        },
        tx
      )
    );

    return {
      status: 201,
      body: {
        id: created.id,
        draft_token: created.draft_token,
        is_premium: created.is_premium,
      },
    };
  },

  async updateCalendar(
    id: string,
    rawInput: unknown,
    headerDraftToken?: string | null
  ): Promise<
    ControllerResult<
      | {
          id: string;
          is_premium: boolean;
          updated: true;
        }
      | { error: string; details?: unknown }
    >
  > {
    if (!uuidSchema.safeParse(id).success) {
      return { status: 400, body: { error: "Invalid calendar id" } };
    }

    const parsed = updateCalendarInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          error: "Invalid calendar update payload",
          details: parsed.error.flatten(),
        },
      };
    }

    const input = parsed.data;
    const providedToken = (headerDraftToken?.trim() || input.draft_token || "").trim();

    if (!providedToken) {
      return {
        status: 401,
        body: { error: "Missing draft_token for calendar update" },
      };
    }

    const existing = await calendarModel.findById(id);
    if (!existing) {
      return { status: 404, body: { error: "Calendar not found" } };
    }

    // Strict ownership check: NEVER overwrite a calendar unless draft_token matches exactly.
    if (!safeEqual(existing.draft_token, providedToken)) {
      return {
        status: 403,
        body: { error: "Forbidden: invalid draft_token" },
      };
    }

    const updated = await calendarModel.runInTransaction(async (tx) => {
      let associatedUserId: string | undefined;

      // Associate buyer email WITHOUT loading or overwriting any prior calendar of that email.
      if (input.email) {
        const user = await userModel.upsertByEmail(
          {
            email: input.email,
            full_name: input.display_name ?? existing.display_name,
            locale: input.locale ?? existing.locale,
          },
          tx
        );
        associatedUserId = user.id;
      }

      return calendarModel.updateWithGoals(
        id,
        {
          ...(associatedUserId ? { user_id: associatedUserId } : {}),
          ...(input.display_name !== undefined
            ? { display_name: input.display_name }
            : {}),
          ...(input.locale !== undefined ? { locale: input.locale } : {}),
          ...(input.paper_size !== undefined
            ? { paper_size: input.paper_size }
            : {}),
          ...(input.week_start !== undefined
            ? { week_start: input.week_start }
            : {}),
          ...(input.theme_config !== undefined
            ? { theme_config: input.theme_config }
            : {}),
          ...(input.goals !== undefined ? { goals: input.goals } : {}),
        },
        tx
      );
    });

    return {
      status: 200,
      body: {
        id: updated.id,
        is_premium: updated.is_premium,
        updated: true,
      },
    };
  },

  /**
   * Returns ONLY safe visual data for `/c/[id]`.
   * NEVER exposes `email`, `user_id`, or `draft_token`.
   */
  async getPublicCalendar(
    id: string
  ): Promise<ControllerResult<PublicCalendarDTO | { error: string }>> {
    if (!uuidSchema.safeParse(id).success) {
      return { status: 400, body: { error: "Invalid calendar id" } };
    }

    const record = await calendarModel.findByIdWithGoals(id);
    if (!record) {
      return { status: 404, body: { error: "Calendar not found" } };
    }

    return {
      status: 200,
      body: {
        id: record.id,
        display_name: record.display_name,
        locale: record.locale,
        paper_size: record.paper_size,
        week_start: record.week_start,
        theme_config: record.theme_config,
        is_premium: record.is_premium,
        goals: record.goals,
      },
    };
  },

  /**
   * Lightweight status endpoint for `/gracias` polling.
   * Requires matching `draft_token` (passed via header or query) and never leaks email.
   */
  async getCalendarStatus(
    id: string,
    providedDraftToken?: string | null
  ): Promise<ControllerResult<CalendarStatusDTO | { error: string }>> {
    if (!uuidSchema.safeParse(id).success) {
      return { status: 400, body: { error: "Invalid calendar id" } };
    }

    const record = await calendarModel.findById(id);
    if (!record) {
      return { status: 404, body: { error: "Calendar not found" } };
    }

    const token = providedDraftToken?.trim();
    if (!token || !safeEqual(record.draft_token, token)) {
      return {
        status: 403,
        body: { error: "Forbidden: valid draft_token required" },
      };
    }

    const latestOrder = record.user_id
      ? await orderModel.findLatestByUserId(record.user_id)
      : null;

    return {
      status: 200,
      body: {
        is_premium: record.is_premium,
        status: record.is_premium ? "approved" : "pending",
        updated_at: (latestOrder?.created_at ?? record.created_at).toISOString(),
      },
    };
  },
};
