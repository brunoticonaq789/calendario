import { z } from "zod";
import {
  isoDateStringSchema,
  lifeAreaSchema,
  localeSchema,
  uuidSchema,
} from "./common.schema";
import { draftTokenSchema } from "./calendar.schema";
import { aiGoalPlanSchema, goalKindSchema } from "./goal.schema";

export const parseGoalsRequestSchema = z.object({
  text: z.string().trim().min(3).max(500),
  locale: localeSchema.default("es"),
});
export type ParseGoalsRequest = z.infer<typeof parseGoalsRequestSchema>;

/**
 * Raw parsed goal returned by Gemini before clamping `short_label` to <= 20 chars.
 */
export const aiParsedGoalRawSchema = z.object({
  title: z.string().trim().min(1).max(160),
  short_label: z.string().trim().min(1).max(60),
  area: lifeAreaSchema,
  kind: goalKindSchema,
  date_start: isoDateStringSchema.nullable().optional(),
  date_end: isoDateStringSchema.nullable().optional(),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7).optional(),
  why: z.string().trim().max(160).optional(),
  tactics: z.array(z.string().trim().min(1).max(200)).min(1).max(5).optional(),
});

export const aiParseGoalsRawResponseSchema = z.object({
  goals: z.array(aiParsedGoalRawSchema).min(1).max(6),
  year_motto: z.string().trim().max(90).optional(),
});

export const aiParsedGoalSchema = aiParsedGoalRawSchema.extend({
  short_label: z.string().trim().min(1).max(20),
});
export type AiParsedGoal = z.infer<typeof aiParsedGoalSchema>;

export const actionPlanRequestSchema = z.object({
  calendarId: uuidSchema,
  draftToken: draftTokenSchema,
});
export type ActionPlanRequest = z.infer<typeof actionPlanRequestSchema>;

export const aiActionPlanItemRawSchema = aiGoalPlanSchema.extend({
  goal_id: z.string().trim().min(1),
});

export const aiActionPlanBatchRawSchema = z.object({
  plans: z.array(aiActionPlanItemRawSchema).min(1),
});
