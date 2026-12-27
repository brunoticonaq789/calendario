import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockGenerateStructuredJson, mockIsGeminiConfigured, mockCalendarModel } =
  vi.hoisted(() => ({
    mockGenerateStructuredJson: vi.fn(),
    mockIsGeminiConfigured: vi.fn(),
    mockCalendarModel: {
      runInTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({})
      ),
      findByIdWithGoals: vi.fn(),
      updateWithGoals: vi.fn(),
    },
  }));

vi.mock("@/lib/gemini", () => ({
  generateStructuredJson: mockGenerateStructuredJson,
  isGeminiConfigured: mockIsGeminiConfigured,
}));

vi.mock("@/models/calendar.model", () => ({
  calendarModel: mockCalendarModel,
}));

import { aiController } from "@/controllers/ai.controller";
import { resetRateLimitStore } from "@/lib/rate-limit";

const SAMPLE_CAL_ID = "22222222-2222-4222-8222-222222222222";
const VALID_TOKEN = "draft_token_ai_valid_1234567890";
const WRONG_TOKEN = "draft_token_ai_wrong_0987654321";

describe("aiController (Gemini optional assistant)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitStore();
    mockIsGeminiConfigured.mockReturnValue(true);
  });

  afterEach(() => {
    resetRateLimitStore();
  });

  it("parses valid goals and clamps short_label > 20 chars with suggestShortLabel", async () => {
    mockGenerateStructuredJson.mockResolvedValue({
      year_motto: "Constancia real en 2027.",
      goals: [
        {
          title: "Correr primera maratón de 10 kilómetros en mayo",
          short_label: "Correr primera maratón de 10 kilómetros",
          area: "health",
          kind: "milestone",
          date_start: "2027-05-15",
          why: "Superar un reto físico personal.",
          tactics: ["Entrenar 3 veces por semana", "Inscribirme en marzo"],
        },
        {
          title: "Leer 30 minutos",
          short_label: "Leer 30 min",
          area: "growth",
          kind: "habit",
          weekdays: [1, 3, 5],
        },
      ],
    });

    const res = await aiController.parseGoals(
      { text: "Correr 10K en mayo y leer 30 min lun/mie/vie", locale: "es" },
      "127.0.0.1"
    );

    expect(res.status).toBe(200);
    expect(res.body.fallback).toBe(false);
    expect(res.body.year_motto).toBe("Constancia real en 2027.");
    expect(res.body.goals).toHaveLength(2);
    expect(res.body.goals?.[0]?.short_label.length).toBeLessThanOrEqual(20);
    expect(res.body.goals?.[0]?.short_label).toBe("Correr primera");
    expect(res.body.goals?.[1]?.short_label).toBe("Leer 30 min");
  });

  it("returns { fallback: true } cleanly when API key is missing", async () => {
    mockIsGeminiConfigured.mockReturnValue(false);

    const res = await aiController.parseGoals(
      { text: "Ahorrar este año y entrenar más", locale: "es" },
      "127.0.0.2"
    );

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ fallback: true });
    expect(mockGenerateStructuredJson).not.toHaveBeenCalled();
  });

  it("rejects action-plan generation with 403 when draft_token is invalid", async () => {
    mockCalendarModel.findByIdWithGoals.mockResolvedValue({
      id: SAMPLE_CAL_ID,
      draft_token: VALID_TOKEN,
      locale: "es",
      goals: [],
    });

    const res = await aiController.generateActionPlan(
      { calendarId: SAMPLE_CAL_ID, draftToken: WRONG_TOKEN },
      null
    );

    expect(res.status).toBe(403);
    expect(res.body.fallback).toBe(true);
    expect(mockGenerateStructuredJson).not.toHaveBeenCalled();
  });

  it("generates ai_plan only for uncached goals and saves them to rule_config", async () => {
    mockCalendarModel.findByIdWithGoals.mockResolvedValue({
      id: SAMPLE_CAL_ID,
      draft_token: VALID_TOKEN,
      locale: "es",
      goals: [
        {
          id: "g-cached",
          area: "health",
          title: "Dormir mejor",
          kind: "habit",
          start_date: "2027-01-01",
          end_date: "2027-12-31",
          rule_config: {
            frequency: "daily",
            ai_plan: {
              tactics: ["Alarma a las 22:30"],
              first_steps: ["Dejar el móvil fuera"],
              plan_b: "Si me atraso, leer 5 min sin pantalla",
            },
          },
        },
        {
          id: "g-new",
          area: "finance",
          title: "Ahorrar fondo emergencia",
          kind: "phase",
          start_date: "2027-01-15",
          end_date: "2027-03-31",
          rule_config: { short_label: "Fondo emerg." },
        },
      ],
    });

    mockGenerateStructuredJson.mockResolvedValue({
      plans: [
        {
          goal_id: "g-new",
          tactics: ["Automatizar aporte", "Separar cuenta"],
          first_steps: ["Calcular 3 meses de gastos"],
          plan_b: "Reducir aporte al 50% en meses difíciles",
        },
      ],
    });

    const res = await aiController.generateActionPlan(
      { calendarId: SAMPLE_CAL_ID, draftToken: VALID_TOKEN },
      VALID_TOKEN
    );

    expect(res.status).toBe(200);
    expect(res.body.fallback).toBe(false);
    expect(res.body.cached_count).toBe(1);
    expect(res.body.generated_count).toBe(1);
    expect(res.body.plans?.["g-cached"]).toBeDefined();
    expect(res.body.plans?.["g-new"]?.plan_b).toContain("50%");
    expect(mockCalendarModel.updateWithGoals).toHaveBeenCalledTimes(1);
  });

  it("enforces in-memory rate limiting cleanly with 429", async () => {
    mockIsGeminiConfigured.mockReturnValue(false);
    for (let i = 0; i < 8; i += 1) {
      await aiController.parseGoals(
        { text: "Meta de prueba 2027", locale: "es" },
        "rate-limit-ip"
      );
    }
    const blocked = await aiController.parseGoals(
      { text: "Meta bloqueada 2027", locale: "es" },
      "rate-limit-ip"
    );
    expect(blocked.status).toBe(429);
    expect(blocked.body.fallback).toBe(true);
  });
});
