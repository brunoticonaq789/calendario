import { describe, expect, it } from "vitest";
import {
  buildPdfCacheKey,
  isPreviewStale,
  PdfBlobCache,
  shouldShowWatermark,
  type PdfCacheKeyInput,
} from "@/core/pdf-cache";

const BASE_INPUT: PdfCacheKeyInput = {
  variant: "calendar",
  locale: "es",
  paperSize: "letter",
  weekStart: "monday",
  paletteId: "esmeralda_editorial",
  primaryColor: "#065F46",
  accentColor: "#059669",
  displayName: "Sofía Méndez",
  isPremium: false,
  yearMotto: "Menos promesas, más constancia visible cada día de 2027.",
  monthlyQuotes: { "01": "Empieza simple." },
  goals: [
    {
      id: "g-1",
      area: "health",
      kind: "milestone",
      title: "Correr 10K",
      start_date: "2027-05-15",
      rule_config: { short_label: "Carrera 10K" },
    },
  ],
  qrUrl: "https://calendariometas2027.app/es/crear",
};

describe("pdf-cache and watermark logic", () => {
  it("enforces watermark strictly whenever isPremium is false", () => {
    expect(shouldShowWatermark(false)).toBe(true);
    expect(shouldShowWatermark(true)).toBe(false);
  });

  it("generates deterministic keys sensitive to variant, locale, paperSize, isPremium, motto, quotes, and ai_plan", () => {
    const baseKey = buildPdfCacheKey(BASE_INPUT);
    expect(baseKey).toBe(buildPdfCacheKey({ ...BASE_INPUT }));

    // Watermark vs clean must produce distinct cache keys
    const cleanKey = buildPdfCacheKey({ ...BASE_INPUT, isPremium: true });
    expect(cleanKey).not.toBe(baseKey);
    expect(baseKey).toContain("-wm-");
    expect(cleanKey).toContain("-clean-");

    // Different variant / locale / paper / motto / quote / ai_plan
    expect(buildPdfCacheKey({ ...BASE_INPUT, variant: "actionBook" })).not.toBe(baseKey);
    expect(buildPdfCacheKey({ ...BASE_INPUT, locale: "pt-BR" })).not.toBe(baseKey);
    expect(buildPdfCacheKey({ ...BASE_INPUT, paperSize: "a4" })).not.toBe(baseKey);
    expect(buildPdfCacheKey({ ...BASE_INPUT, yearMotto: "Nuevo lema 2027" })).not.toBe(baseKey);
    expect(
      buildPdfCacheKey({ ...BASE_INPUT, monthlyQuotes: { "01": "Frase cambiada" } })
    ).not.toBe(baseKey);
    expect(
      buildPdfCacheKey({
        ...BASE_INPUT,
        goals: [
          {
            ...BASE_INPUT.goals[0]!,
            rule_config: {
              short_label: "Carrera 10K",
              ai_plan: {
                tactics: ["Entrenar 3x/sem"],
                first_steps: ["Comprar zapatillas"],
                plan_b: "Caminar 30 min",
              },
            },
          },
        ],
      })
    ).not.toBe(baseKey);
  });

  it("detects stale previews accurately when inputs diverge from last rendered key", () => {
    const renderedKey = buildPdfCacheKey(BASE_INPUT);
    expect(isPreviewStale(renderedKey, null)).toBe(false);
    expect(isPreviewStale(renderedKey, renderedKey)).toBe(false);

    const editedKey = buildPdfCacheKey({
      ...BASE_INPUT,
      monthlyQuotes: { "02": "Nueva frase de febrero." },
    });
    expect(isPreviewStale(editedKey, renderedKey)).toBe(true);
  });

  it("caches and invalidates Blobs per variant independently", () => {
    const cache = new PdfBlobCache();
    const calKey = buildPdfCacheKey({ ...BASE_INPUT, variant: "calendar" });
    const bookKey = buildPdfCacheKey({ ...BASE_INPUT, variant: "actionBook" });
    const calBlob = new Blob(["cal"], { type: "application/pdf" });
    const bookBlob = new Blob(["book"], { type: "application/pdf" });

    cache.set(calKey, calBlob);
    cache.set(bookKey, bookBlob);
    expect(cache.size).toBe(2);
    expect(cache.get(calKey)).toBe(calBlob);
    expect(cache.get(bookKey)).toBe(bookBlob);

    cache.invalidateVariant("calendar");
    expect(cache.has(calKey)).toBe(false);
    expect(cache.has(bookKey)).toBe(true);

    cache.clear();
    expect(cache.size).toBe(0);
  });
});
