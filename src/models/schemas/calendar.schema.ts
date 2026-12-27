import { z } from "zod";
import {
  localeSchema,
  paperSizeSchema,
  themeConfigSchema,
  uuidSchema,
  weekStartSchema,
} from "./common.schema";
import { createGoalInputSchema, goalSchema } from "./goal.schema";

export const draftTokenSchema = z
  .string()
  .trim()
  .min(16, "draft_token must have at least 16 characters")
  .max(128, "draft_token cannot exceed 128 characters");

const optionalEmailSchema = z
  .string()
  .trim()
  .email()
  .toLowerCase()
  .or(z.literal(""))
  .transform((val) => (val === "" ? undefined : val))
  .optional();

export const createCalendarInputSchema = z.object({
  draft_token: draftTokenSchema.optional(),
  display_name: z.string().trim().min(1).max(120),
  email: optionalEmailSchema,
  locale: localeSchema.default("es"),
  paper_size: paperSizeSchema.optional(),
  week_start: weekStartSchema.optional(),
  theme_config: themeConfigSchema.default({
    paletteId: "esmeralda_editorial",
    showWeekNumbers: false,
  }),
  goals: z.array(createGoalInputSchema).max(200).optional(),
});
export type CreateCalendarInput = z.infer<typeof createCalendarInputSchema>;

export const updateCalendarInputSchema = z.object({
  draft_token: draftTokenSchema.optional(),
  display_name: z.string().trim().min(1).max(120).optional(),
  email: optionalEmailSchema,
  locale: localeSchema.optional(),
  paper_size: paperSizeSchema.optional(),
  week_start: weekStartSchema.optional(),
  theme_config: themeConfigSchema.optional(),
  goals: z.array(createGoalInputSchema).max(200).optional(),
});
export type UpdateCalendarInput = z.infer<typeof updateCalendarInputSchema>;

export const calendarSchema = z.object({
  id: uuidSchema,
  user_id: uuidSchema.nullable(),
  draft_token: draftTokenSchema,
  display_name: z.string().trim().min(1).max(120),
  locale: localeSchema,
  paper_size: paperSizeSchema,
  week_start: weekStartSchema,
  theme_config: themeConfigSchema,
  is_premium: z.boolean().default(false),
  created_at: z.string().datetime(),
  goals: z.array(goalSchema).optional(),
});
export type Calendar = z.infer<typeof calendarSchema>;
