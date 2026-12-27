import type {
  Locale,
  PaperFormat,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { LOCALE_DEFAULTS } from "@/models/schemas/common.schema";

/**
 * Exact typographical conversion factor required by SPEC v1.0.
 * 1 mm = 2.83465 pt
 */
export const MM_TO_PT = 2.83465 as const;

/**
 * Minimum print-safe margin on every edge (in millimeters).
 */
export const SAFE_MARGIN_MM = 12 as const;

export type PaperOrientation = "portrait" | "landscape";

export interface PaperDimensionMm {
  readonly widthMm: number;
  readonly heightMm: number;
}

/**
 * True physical sheet dimensions in portrait orientation (mm).
 * Never scale A4 to simulate Letter or vice versa.
 */
export const PAPER_DIMENSIONS_MM: Record<PaperFormat, PaperDimensionMm> = {
  letter: { widthMm: 215.9, heightMm: 279.4 },
  a4: { widthMm: 210, heightMm: 297 },
  a3: { widthMm: 297, heightMm: 420 },
} as const;

export interface PaperSpec {
  readonly format: PaperFormat;
  readonly orientation: PaperOrientation;
  readonly widthMm: number;
  readonly heightMm: number;
  readonly widthPt: number;
  readonly heightPt: number;
  readonly safeMarginMm: number;
  readonly safeMarginPt: number;
  readonly printableMm: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  readonly printablePt: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

/**
 * Converts millimeters to PostScript points using the exact 2.83465 factor.
 */
export function mmToPt(mm: number): number {
  return mm * MM_TO_PT;
}

/**
 * Converts PostScript points back to millimeters.
 */
export function ptToMm(pt: number): number {
  return pt / MM_TO_PT;
}

/**
 * Returns full geometry for a given physical paper format and orientation.
 */
export function getPaperSpec(
  format: PaperFormat,
  orientation: PaperOrientation = "portrait",
  marginMm: number = SAFE_MARGIN_MM
): PaperSpec {
  const safeMarginMm = Math.max(SAFE_MARGIN_MM, marginMm);
  const base = PAPER_DIMENSIONS_MM[format];

  const widthMm = orientation === "portrait" ? base.widthMm : base.heightMm;
  const heightMm = orientation === "portrait" ? base.heightMm : base.widthMm;

  const printableWidthMm = widthMm - safeMarginMm * 2;
  const printableHeightMm = heightMm - safeMarginMm * 2;

  return {
    format,
    orientation,
    widthMm,
    heightMm,
    widthPt: mmToPt(widthMm),
    heightPt: mmToPt(heightMm),
    safeMarginMm,
    safeMarginPt: mmToPt(safeMarginMm),
    printableMm: {
      x: safeMarginMm,
      y: safeMarginMm,
      width: printableWidthMm,
      height: printableHeightMm,
    },
    printablePt: {
      x: mmToPt(safeMarginMm),
      y: mmToPt(safeMarginMm),
      width: mmToPt(printableWidthMm),
      height: mmToPt(printableHeightMm),
    },
  };
}

export function getDefaultPaperSize(locale: Locale): PaperSize {
  return LOCALE_DEFAULTS[locale].paperSize;
}

export function getDefaultWeekStart(locale: Locale): WeekStart {
  return LOCALE_DEFAULTS[locale].weekStart;
}
