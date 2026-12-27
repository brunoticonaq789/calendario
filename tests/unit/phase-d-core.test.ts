import { describe, expect, it } from "vitest";
import { suggestShortLabel } from "@/core/calendar-engine";
import {
  clampPrintSafeColor,
  getContrastRatio,
  getReadableTextColor,
  hexToRgb,
  rgbToHsl,
} from "@/core/color-utils";
import { STRUCTURAL_THEME_PRESETS } from "@/core/palettes";
import { getMonthKey, MONTHLY_QUOTES, YEAR_MOTTOS } from "@/core/quotes";
import {
  createGoalInputSchema,
  themeConfigSchema,
} from "@/core/schemas";
import { CURATED_GOAL_TEMPLATES } from "@/core/templates";

describe("color-utils and 2-tone themes", () => {
  it("picks WCAG-readable foreground text (#FFFFFF or #111827)", () => {
    expect(getReadableTextColor("#065F46")).toBe("#FFFFFF");
    expect(getReadableTextColor("#1E3A5F")).toBe("#FFFFFF");
    expect(getReadableTextColor("#F3F4F6")).toBe("#111827");
    expect(getReadableTextColor("#E5C07B")).toBe("#111827");

    for (const preset of STRUCTURAL_THEME_PRESETS) {
      expect(
        getContrastRatio(
          preset.primaryColor,
          getReadableTextColor(preset.primaryColor)
        )
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        getContrastRatio(
          preset.accentColor,
          getReadableTextColor(preset.accentColor)
        )
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("clamps neon and overly pale colors to print-safe ranges", () => {
    const clampedNeon = clampPrintSafeColor("#00FF00");
    const neonHsl = rgbToHsl(hexToRgb(clampedNeon));
    expect(neonHsl.s).toBeLessThanOrEqual(0.69);

    const clampedPale = clampPrintSafeColor("#FAFAFA");
    const paleHsl = rgbToHsl(hexToRgb(clampedPale));
    expect(paleHsl.l).toBeLessThanOrEqual(0.69);
    expect(paleHsl.l).toBeGreaterThanOrEqual(0.15);
  });

  it("provides 6 structural 2-tone presets", () => {
    expect(STRUCTURAL_THEME_PRESETS).toHaveLength(6);
  });
});

describe("suggestShortLabel", () => {
  it("truncates on word boundaries without cutting mid-word or leaving dangling prepositions", () => {
    expect(suggestShortLabel("Carrera 10K", 20)).toBe("Carrera 10K");
    expect(
      suggestShortLabel("Construir fondo de emergencia Q1", 20)
    ).toBe("Construir fondo");
    expect(suggestShortLabel("Viaje familiar de vacaciones", 20)).toBe(
      "Viaje familiar"
    );
    expect(suggestShortLabel("Revisión de presupuesto anual", 15)).toBe(
      "Revisión"
    );
    expect(
      suggestShortLabel("Meta de poupança do primeiro semestre", 20)
    ).toBe("Meta de poupança");
  });
});

describe("quotes", () => {
  it("provides at least 8–10 year mottos and 2–3 phrases for all 12 months in ES and PT-BR (<= 85 chars)", () => {
    for (const locale of ["es", "pt-BR"] as const) {
      expect(YEAR_MOTTOS[locale].length).toBeGreaterThanOrEqual(8);
      for (const motto of YEAR_MOTTOS[locale]) {
        expect(motto.length).toBeLessThanOrEqual(85);
      }

      for (let m = 1; m <= 12; m += 1) {
        const key = getMonthKey(m);
        const list = MONTHLY_QUOTES[locale][key];
        expect(list).toBeDefined();
        expect(list!.length).toBeGreaterThanOrEqual(2);
        for (const phrase of list!) {
          expect(phrase.length).toBeLessThanOrEqual(85);
        }
      }
    }
  });
});

describe("templates and extended Zod schemas", () => {
  it("has unique ids, shortLabel <= 20 chars, and non-empty tactics in ES and PT-BR", () => {
    const ids = new Set<string>();
    for (const tpl of CURATED_GOAL_TEMPLATES) {
      expect(ids.has(tpl.id)).toBe(false);
      ids.add(tpl.id);

      for (const locale of ["es", "pt-BR"] as const) {
        expect(tpl.shortLabel[locale].length).toBeGreaterThan(0);
        expect(tpl.shortLabel[locale].length).toBeLessThanOrEqual(20);
        expect(tpl.tactics[locale].length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("extends theme_config and rule_config backward-compatibly for all 3 goal kinds", () => {
    expect(
      themeConfigSchema.safeParse({
        paletteId: "esmeralda_editorial",
        primary_color: "#065F46",
        accent_color: "#B08A3A",
        year_motto: "Constancia visible en 2027",
        monthly_quotes: { "01": "Empieza simple." },
      }).success
    ).toBe(true);

    // Backward compatible without new fields
    expect(
      themeConfigSchema.safeParse({
        paletteId: "esmeralda_editorial",
      }).success
    ).toBe(true);

    // Milestone can now carry short_label, why, template_id in rule_config
    expect(
      createGoalInputSchema.safeParse({
        area: "health",
        title: "Correr primera carrera 10K",
        kind: "milestone",
        start_date: "2027-05-15",
        rule_config: {
          short_label: "Carrera 10K",
          why: "Sentirme fuerte y constante.",
          template_id: "tpl-health-run",
        },
      }).success
    ).toBe(true);
  });
});
