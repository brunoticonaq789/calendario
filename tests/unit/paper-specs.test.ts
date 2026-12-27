import { describe, expect, it } from "vitest";
import {
  getDefaultPaperSize,
  getDefaultWeekStart,
  getPaperSpec,
  MM_TO_PT,
  mmToPt,
  SAFE_MARGIN_MM,
} from "@/core/paper-specs";

describe("paper-specs", () => {
  it("converts mm to pt using the exact factor 2.83465", () => {
    expect(MM_TO_PT).toBe(2.83465);
    expect(mmToPt(1)).toBeCloseTo(2.83465, 8);
    expect(mmToPt(12)).toBeCloseTo(34.0158, 6);
    expect(mmToPt(210)).toBeCloseTo(595.2765, 6);
    expect(mmToPt(297)).toBeCloseTo(841.89105, 6);
    expect(mmToPt(420)).toBeCloseTo(1190.553, 6);
  });

  it("keeps true physical dimensions for Letter, A4, and A3 with >= 12mm safe margin", () => {
    const letter = getPaperSpec("letter", "portrait");
    expect(letter.widthMm).toBe(215.9);
    expect(letter.heightMm).toBe(279.4);
    expect(letter.widthPt).toBeCloseTo(215.9 * 2.83465, 6);
    expect(letter.heightPt).toBeCloseTo(279.4 * 2.83465, 6);
    expect(letter.safeMarginMm).toBeGreaterThanOrEqual(SAFE_MARGIN_MM);
    expect(letter.printableMm.width).toBeCloseTo(215.9 - 24, 6);

    const a4 = getPaperSpec("a4", "portrait");
    expect(a4.widthMm).toBe(210);
    expect(a4.heightMm).toBe(297);
    expect(a4.widthMm).not.toBe(letter.widthMm);
    expect(a4.heightMm).not.toBe(letter.heightMm);

    const a3Landscape = getPaperSpec("a3", "landscape");
    expect(a3Landscape.widthMm).toBe(420);
    expect(a3Landscape.heightMm).toBe(297);
    expect(a3Landscape.printablePt.width).toBeCloseTo((420 - 24) * 2.83465, 6);

    // Margin can never drop below SAFE_MARGIN_MM (12mm)
    const clamped = getPaperSpec("a4", "portrait", 4);
    expect(clamped.safeMarginMm).toBe(12);
  });

  it("provides bilingual locale defaults (es: Letter/Monday, pt-BR: A4/Sunday)", () => {
    expect(getDefaultPaperSize("es")).toBe("letter");
    expect(getDefaultWeekStart("es")).toBe("monday");
    expect(getDefaultPaperSize("pt-BR")).toBe("a4");
    expect(getDefaultWeekStart("pt-BR")).toBe("sunday");
  });
});
