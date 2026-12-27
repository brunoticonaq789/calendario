import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  Locale,
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";

export type PdfVariant = "calendar" | "actionBook";

export interface PdfCacheKeyInput {
  variant: PdfVariant;
  locale: Locale;
  paperSize: PaperSize;
  weekStart: WeekStart;
  paletteId: PaletteId;
  primaryColor?: string;
  accentColor?: string;
  displayName: string;
  isPremium: boolean;
  yearMotto?: string;
  monthlyQuotes?: Record<string, string>;
  goals: readonly CalendarGoalInput[];
  qrUrl: string;
}

/**
 * Watermark MUST appear whenever `isPremium` is false (both preview and download).
 */
export function shouldShowWatermark(isPremium: boolean): boolean {
  return !isPremium;
}

function stableHash(input: string): string {
  // Lightweight deterministic FNV-1a 32-bit hash (pure JS, browser & Node safe)
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Builds a deterministic cache key representing all PDF inputs.
 * Any edit to locale, paperSize, isPremium, motto, goals/ai_plan, or monthly quotes
 * produces a different key so the preview is flagged stale and Blob cache misses cleanly.
 */
export function buildPdfCacheKey(input: PdfCacheKeyInput): string {
  const normalizedQuotes = Object.keys(input.monthlyQuotes ?? {})
    .sort()
    .reduce<Record<string, string>>((acc, key) => {
      const value = input.monthlyQuotes?.[key]?.trim();
      if (value) acc[key] = value;
      return acc;
    }, {});

  const canonical = JSON.stringify({
    variant: input.variant,
    locale: input.locale,
    paperSize: input.paperSize,
    weekStart: input.weekStart,
    paletteId: input.paletteId,
    primaryColor: input.primaryColor ?? "",
    accentColor: input.accentColor ?? "",
    displayName: input.displayName.trim(),
    isPremium: input.isPremium,
    yearMotto: (input.yearMotto ?? "").trim(),
    monthlyQuotes: normalizedQuotes,
    qrUrl: input.qrUrl,
    goals: input.goals.map((g) => ({
      id: g.id,
      area: g.area,
      kind: g.kind,
      title: g.title,
      start_date: g.start_date ?? null,
      end_date: g.end_date ?? null,
      rule_config: g.rule_config ?? null,
    })),
  });

  return `${input.variant}-${input.locale}-${input.paperSize}-${input.isPremium ? "clean" : "wm"}-${stableHash(canonical)}`;
}

/**
 * Returns true when the live inputs differ from the last rendered preview key.
 */
export function isPreviewStale(
  currentKey: string,
  renderedKey: string | null
): boolean {
  return renderedKey !== null && currentKey !== renderedKey;
}

/**
 * Simple in-memory Blob cache keyed by `buildPdfCacheKey(...)`.
 */
export class PdfBlobCache {
  private readonly store = new Map<string, Blob>();

  get(key: string): Blob | undefined {
    return this.store.get(key);
  }

  set(key: string, blob: Blob): void {
    this.store.set(key, blob);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  invalidateVariant(variant: PdfVariant): void {
    for (const key of Array.from(this.store.keys())) {
      if (key.startsWith(`${variant}-`)) {
        this.store.delete(key);
      }
    }
  }

  clear(): void {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }
}
