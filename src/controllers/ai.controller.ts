import { suggestShortLabel } from "@/core/calendar-engine";
import { safeEqual } from "@/lib/crypto";
import { generateStructuredJson, isGeminiConfigured } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { calendarModel, type CalendarGoalDTO } from "@/models/calendar.model";
import {
  actionPlanRequestSchema,
  aiActionPlanBatchRawSchema,
  aiParseGoalsRawResponseSchema,
  parseGoalsRequestSchema,
  type AiParsedGoal,
} from "@/models/schemas/ai.schema";
import type { AiGoalPlan } from "@/models/schemas/goal.schema";
import type { ControllerResult } from "./calendar.controller";

const PARSE_GOALS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    year_motto: { type: "string" },
    goals: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          short_label: { type: "string" },
          area: {
            type: "string",
            enum: [
              "health",
              "career",
              "finance",
              "relationships",
              "growth",
              "creativity",
            ],
          },
          kind: {
            type: "string",
            enum: ["milestone", "habit", "phase"],
          },
          date_start: { type: ["string", "null"] },
          date_end: { type: ["string", "null"] },
          weekdays: {
            type: "array",
            items: { type: "integer" },
          },
          why: { type: "string" },
          tactics: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["title", "short_label", "area", "kind"],
      },
    },
  },
  required: ["goals"],
};

const ACTION_PLAN_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    plans: {
      type: "array",
      items: {
        type: "object",
        properties: {
          goal_id: { type: "string" },
          tactics: {
            type: "array",
            items: { type: "string" },
          },
          first_steps: {
            type: "array",
            items: { type: "string" },
          },
          plan_b: { type: "string" },
        },
        required: ["goal_id", "tactics", "first_steps", "plan_b"],
      },
    },
  },
  required: ["plans"],
};

export interface ParseGoalsResponseBody {
  fallback: boolean;
  goals?: AiParsedGoal[];
  year_motto?: string;
  error?: string;
  details?: unknown;
}

export interface ActionPlanResponseBody {
  fallback: boolean;
  plans?: Record<string, AiGoalPlan>;
  cached_count?: number;
  skipped_template_count?: number;
  generated_count?: number;
  error?: string;
  details?: unknown;
}

function clampParsedGoal(
  goal: {
    title: string;
    short_label: string;
    area: AiParsedGoal["area"];
    kind: AiParsedGoal["kind"];
    date_start?: string | null;
    date_end?: string | null;
    weekdays?: number[];
    why?: string;
    tactics?: string[];
  }
): AiParsedGoal {
  const shortLabel =
    goal.short_label.trim().length <= 20
      ? goal.short_label.trim()
      : suggestShortLabel(goal.short_label, 20);

  return {
    title: goal.title.trim(),
    short_label: shortLabel || suggestShortLabel(goal.title, 20),
    area: goal.area,
    kind: goal.kind,
    date_start: goal.date_start ?? null,
    date_end: goal.date_end ?? null,
    ...(goal.weekdays ? { weekdays: goal.weekdays } : {}),
    ...(goal.why ? { why: goal.why.trim().slice(0, 160) } : {}),
    ...(goal.tactics ? { tactics: goal.tactics.slice(0, 5) } : {}),
  };
}

export const aiController = {
  async parseGoals(
    rawInput: unknown,
    rateLimitKey: string = "anonymous"
  ): Promise<ControllerResult<ParseGoalsResponseBody>> {
    const parsedReq = parseGoalsRequestSchema.safeParse(rawInput);
    if (!parsedReq.success) {
      return {
        status: 400,
        body: {
          fallback: true,
          error: "Invalid parse-goals payload",
          details: parsedReq.error.flatten(),
        },
      };
    }

    const limit = checkRateLimit(
      `parse-goals:${rateLimitKey}`,
      8,
      60_000,
      10_000
    );
    if (!limit.allowed) {
      return {
        status: 429,
        body: {
          fallback: true,
          error: "Rate limit exceeded. Try again shortly.",
        },
      };
    }

    if (!isGeminiConfigured()) {
      console.warn("[ai.parseGoals] Gemini is not configured (missing API key)");
      return { status: 200, body: { fallback: true, error: "not_configured" } };
    }

    const { text, locale } = parsedReq.data;
    const langName = locale === "pt-BR" ? "Brazilian Portuguese" : "Spanish";
    const prompt = [
      `You are a 2027 annual planning assistant. Respond strictly in ${langName} as JSON.`,
      `Extract between 1 and 6 concrete goals for the year 2027 from the user sentence below.`,
      `Rules:`,
      `- area must be one of: health, career, finance, relationships, growth, creativity.`,
      `- kind must be one of: milestone (single date_start YYYY-MM-DD in 2027), phase (date_start + date_end YYYY-MM-DD in 2027), habit (weekdays array 0=Sun..6=Sat).`,
      `- short_label MUST be <= 20 characters and never cut a word mid-way.`,
      `- If a milestone lacks a date, pick a realistic YYYY-MM-DD in 2027.`,
      `- If a phase lacks dates, pick a realistic 2027 range where date_end >= date_start.`,
      `- Include a brief year_motto (<= 85 chars) in ${langName}.`,
      `- Include optional why (<= 140 chars) and 2-3 concrete tactics per goal.`,
      `User text: ${text}`,
    ].join("\n");

    const rawAi = await generateStructuredJson({
      prompt,
      schema: PARSE_GOALS_JSON_SCHEMA,
    });
    if (!rawAi) {
      console.warn("[ai.parseGoals] generateStructuredJson returned null");
      return { status: 200, body: { fallback: true, error: "ai_null" } };
    }

    const validated = aiParseGoalsRawResponseSchema.safeParse(rawAi);
    if (!validated.success) {
      console.warn(
        "[ai.parseGoals] Zod validation failed:",
        JSON.stringify(validated.error.issues, null, 2)
      );
      console.warn(
        "[ai.parseGoals] Raw AI payload:",
        JSON.stringify(rawAi, null, 2)
      );
      return { status: 200, body: { fallback: true, error: "schema_failed" } };
    }

    const goals = validated.data.goals.map(clampParsedGoal);
    return {
      status: 200,
      body: {
        fallback: false,
        goals,
        ...(validated.data.year_motto
          ? { year_motto: validated.data.year_motto.slice(0, 90) }
          : {}),
      },
    };
  },

  async generateActionPlan(
    rawInput: unknown,
    headerDraftToken?: string | null
  ): Promise<ControllerResult<ActionPlanResponseBody>> {
    const merged =
      rawInput && typeof rawInput === "object"
        ? {
          ...(rawInput as Record<string, unknown>),
          ...(headerDraftToken?.trim()
            ? { draftToken: headerDraftToken.trim() }
            : {}),
        }
        : rawInput;

    const parsedReq = actionPlanRequestSchema.safeParse(merged);
    if (!parsedReq.success) {
      return {
        status: 400,
        body: {
          fallback: true,
          error: "Invalid action-plan payload",
          details: parsedReq.error.flatten(),
        },
      };
    }

    const { calendarId, draftToken } = parsedReq.data;
    const calendar = await calendarModel.findByIdWithGoals(calendarId);
    if (!calendar) {
      return {
        status: 404,
        body: { fallback: true, error: "Calendar not found" },
      };
    }

    if (!safeEqual(calendar.draft_token, draftToken)) {
      return {
        status: 403,
        body: { fallback: true, error: "Forbidden: invalid draft_token" },
      };
    }

    const limit = checkRateLimit(
      `action-plan:${draftToken}`,
      6,
      60_000,
      10_000
    );
    if (!limit.allowed) {
      return {
        status: 429,
        body: {
          fallback: true,
          error: "Rate limit exceeded. Try again shortly.",
        },
      };
    }

    const cachedPlans: Record<string, AiGoalPlan> = {};
    const pendingGoals: CalendarGoalDTO[] = [];
    let skippedTemplateCount = 0;

    for (const g of calendar.goals) {
      const existingPlan = g.rule_config?.ai_plan;
      if (existingPlan) {
        cachedPlans[g.id] = existingPlan;
        continue;
      }
      // Skip curated templates to protect Gemini Free Tier quota
      if (g.rule_config?.template_id) {
        skippedTemplateCount += 1;
        continue;
      }
      pendingGoals.push(g);
    }

    // All goals already cached or covered by curated templates
    if (pendingGoals.length === 0) {
      return {
        status: 200,
        body: {
          fallback: false,
          plans: cachedPlans,
          cached_count: Object.keys(cachedPlans).length,
          skipped_template_count: skippedTemplateCount,
          generated_count: 0,
        },
      };
    }

    if (!isGeminiConfigured()) {
      return {
        status: 200,
        body: {
          fallback: true,
          plans: cachedPlans,
          cached_count: Object.keys(cachedPlans).length,
          skipped_template_count: skippedTemplateCount,
          generated_count: 0,
        },
      };
    }

    const langName =
      calendar.locale === "pt-BR" ? "Brazilian Portuguese" : "Spanish";
    const goalsList = pendingGoals.map((g) => ({
      goal_id: g.id,
      title: g.title,
      area: g.area,
      kind: g.kind,
      start_date: g.start_date,
      end_date: g.end_date,
      why: g.rule_config?.why ?? null,
    }));

    const prompt = [
      `You are a practical 2027 execution coach. Respond strictly in ${langName} as JSON.`,
      `For each goal below, produce an actionable plan with:`,
      `- goal_id: exact id provided`,
      `- tactics: 3 concrete ongoing tactics`,
      `- first_steps: 3 immediate first steps doable this week`,
      `- plan_b: 1 concise fallback strategy if the user gets off track`,
      `Goals: ${JSON.stringify(goalsList)}`,
    ].join("\n");

    const rawAi = await generateStructuredJson({
      prompt,
      schema: ACTION_PLAN_JSON_SCHEMA,
    });
    if (!rawAi) {
      return {
        status: 200,
        body: {
          fallback: true,
          plans: cachedPlans,
          cached_count: Object.keys(cachedPlans).length,
          skipped_template_count: skippedTemplateCount,
          generated_count: 0,
        },
      };
    }

    const validated = aiActionPlanBatchRawSchema.safeParse(rawAi);
    if (!validated.success) {
      return {
        status: 200,
        body: {
          fallback: true,
          plans: cachedPlans,
          cached_count: Object.keys(cachedPlans).length,
          skipped_template_count: skippedTemplateCount,
          generated_count: 0,
        },
      };
    }

    const newPlansById = new Map<string, AiGoalPlan>();
    for (const item of validated.data.plans) {
      if (pendingGoals.some((g) => g.id === item.goal_id)) {
        newPlansById.set(item.goal_id, {
          tactics: item.tactics.slice(0, 6),
          first_steps: item.first_steps.slice(0, 6),
          plan_b: item.plan_b.slice(0, 240),
        });
      }
    }

    if (newPlansById.size === 0) {
      return {
        status: 200,
        body: {
          fallback: true,
          plans: cachedPlans,
          cached_count: Object.keys(cachedPlans).length,
          generated_count: 0,
        },
      };
    }

    // Persist generated plans into goals.rule_config JSONB cache
    const updatedGoalsInput = calendar.goals.map((g) => {
      const freshPlan = newPlansById.get(g.id);
      return {
        area: g.area,
        title: g.title,
        kind: g.kind,
        start_date: g.start_date,
        end_date: g.end_date,
        rule_config: freshPlan
          ? { ...(g.rule_config ?? {}), ai_plan: freshPlan }
          : (g.rule_config ?? null),
      };
    });

    await calendarModel.runInTransaction((tx) =>
      calendarModel.updateWithGoals(calendar.id, { goals: updatedGoalsInput }, tx)
    );

    const mergedPlans: Record<string, AiGoalPlan> = { ...cachedPlans };
    for (const [id, plan] of newPlansById.entries()) {
      mergedPlans[id] = plan;
    }

    return {
      status: 200,
      body: {
        fallback: false,
        plans: mergedPlans,
        cached_count: Object.keys(cachedPlans).length,
        skipped_template_count: skippedTemplateCount,
        generated_count: newPlansById.size,
      },
    };
  },
};
