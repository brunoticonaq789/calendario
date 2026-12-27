import { describe, expect, it } from "vitest";
import { DEFAULT_PALETTE_ID, PRINT_PALETTES } from "@/core/palettes";
import {
  createGoalInputSchema,
  isoDateStringSchema,
  LIFE_AREAS,
  PALETTE_IDS,
} from "@/core/schemas";

describe("palettes and schemas", () => {
  it("defines exactly 2 print-safe palettes with esmeralda_editorial as default and unique shapes per area", () => {
    expect(PALETTE_IDS).toHaveLength(2);
    expect(DEFAULT_PALETTE_ID).toBe("esmeralda_editorial");
    expect(PRINT_PALETTES.esmeralda_editorial.paperBg).toBe("#FFFFFF");
    expect(PRINT_PALETTES.esmeralda_editorial.headerBg).toBe("#065F46");
    expect(PRINT_PALETTES.esmeralda_editorial.accent).toBe("#059669");

    for (const id of PALETTE_IDS) {
      const palette = PRINT_PALETTES[id];
      const shapes = LIFE_AREAS.map((area) => palette.areas[area].shape);
      expect(new Set(shapes).size).toBe(LIFE_AREAS.length);
    }
  });

  it("validates pure YYYY-MM-DD strings and rejects impossible dates", () => {
    expect(isoDateStringSchema.safeParse("2027-02-28").success).toBe(true);
    expect(isoDateStringSchema.safeParse("2027-02-29").success).toBe(false);
    expect(isoDateStringSchema.safeParse("2027-13-01").success).toBe(false);
    expect(
      isoDateStringSchema.safeParse("2027-02-28T00:00:00.000Z").success
    ).toBe(false);
  });

  it("validates goal kinds and date ordering with Zod", () => {
    expect(
      createGoalInputSchema.safeParse({
        area: "health",
        title: "Correr 10K",
        kind: "milestone",
        start_date: "2027-05-15",
      }).success
    ).toBe(true);

    expect(
      createGoalInputSchema.safeParse({
        area: "health",
        title: "Sin fecha",
        kind: "milestone",
      }).success
    ).toBe(false);

    expect(
      createGoalInputSchema.safeParse({
        area: "career",
        title: "Rango invertido",
        kind: "phase",
        start_date: "2027-06-10",
        end_date: "2027-06-01",
      }).success
    ).toBe(false);
  });
});
