import { z } from "zod";
import {
  isoDateStringSchema,
  lifeAreaSchema,
  uuidSchema,
} from "./common.schema";

export const GOAL_KINDS = ["milestone", "habit", "phase"] as const;
export const goalKindSchema = z.enum(GOAL_KINDS);
export type GoalKind = z.infer<typeof goalKindSchema>;

export const CURRENCIES = ["BOB", "USD", "BRL"] as const;
export const currencySchema = z.enum(CURRENCIES);
export type Currency = z.infer<typeof currencySchema>;

export const aiGoalPlanSchema = z.object({
  tactics: z.array(z.string().trim().min(1).max(200)).min(1).max(6),
  first_steps: z.array(z.string().trim().min(1).max(200)).min(1).max(6),
  plan_b: z.string().trim().min(1).max(240),
});
export type AiGoalPlan = z.infer<typeof aiGoalPlanSchema>;

export const habitRuleConfigSchema = z.object({
  frequency: z.enum(["daily", "weekly", "monthly"]).optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).max(7).optional(),
  intervalDays: z.number().int().min(1).max(365).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  short_label: z.string().trim().max(20).optional(),
  why: z.string().trim().max(160).optional(),
  template_id: z.string().trim().max(80).optional(),
  ai_plan: aiGoalPlanSchema.optional(),
  /** Opcional: importe objetivo para metas financieras (y micro-badge mensual) */
  amount: z.number().finite().positive().max(1_000_000_000).optional(),
  currency: currencySchema.optional(),
  /** Control de aprobación explícita para metas creadas con IA */
  source: z.enum(["manual", "template", "ai"]).optional(),
  ai_approved: z.boolean().optional(),
});
export type HabitRuleConfig = z.infer<typeof habitRuleConfigSchema>;

export function formatFinancialBadge(
  amount?: number | null,
  currency?: Currency | null
): string | null {
  if (!amount || amount <= 0) return null;
  const code = currency ?? "USD";
  const symbol = code === "BOB" ? "Bs" : code === "BRL" ? "R$" : "$";
  const formatted = new Intl.NumberFormat("es-BO", {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
  return `${symbol} ${formatted}`;
}

export const goalBaseSchema = z.object({
  area: lifeAreaSchema,
  title: z.string().trim().min(1).max(160),
  kind: goalKindSchema,
  start_date: isoDateStringSchema.nullable().optional(),
  end_date: isoDateStringSchema.nullable().optional(),
  rule_config: habitRuleConfigSchema.nullable().optional(),
});

function validateGoalDates(
  data: {
    kind: GoalKind;
    start_date?: string | null;
    end_date?: string | null;
  },
  ctx: z.RefinementCtx
) {
  if (data.kind === "milestone" && !data.start_date) {
    ctx.addIssue({
      code: "custom",
      path: ["start_date"],
      message: "Milestone goals require a start_date (YYYY-MM-DD).",
    });
  }

  if (data.kind === "phase") {
    if (!data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["start_date"],
        message: "Phase goals require a start_date.",
      });
    }
    if (!data.end_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Phase goals require an end_date.",
      });
    }
  }

  if (data.start_date && data.end_date && data.end_date < data.start_date) {
    ctx.addIssue({
      code: "custom",
      path: ["end_date"],
      message: "end_date must be greater than or equal to start_date.",
    });
  }
}

export const createGoalInputSchema = goalBaseSchema.superRefine(
  validateGoalDates
);
export type CreateGoalInput = z.infer<typeof createGoalInputSchema>;

export const updateGoalInputSchema = goalBaseSchema
  .partial()
  .refine((val) => Object.keys(val).length > 0, {
    message: "At least one field must be provided to update a goal.",
  });
export type UpdateGoalInput = z.infer<typeof updateGoalInputSchema>;

export const goalSchema = goalBaseSchema.extend({
  id: uuidSchema,
  calendar_id: uuidSchema,
  start_date: isoDateStringSchema.nullable(),
  end_date: isoDateStringSchema.nullable(),
  rule_config: habitRuleConfigSchema.nullable(),
  created_at: z.string().datetime(),
});
export type Goal = z.infer<typeof goalSchema>;