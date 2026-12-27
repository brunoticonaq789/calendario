import { z } from "zod";

export const LOCALES = ["es", "pt-BR"] as const;
export const localeSchema = z.enum(LOCALES);
export type Locale = z.infer<typeof localeSchema>;

export const PAPER_SIZES = ["letter", "a4"] as const;
export const paperSizeSchema = z.enum(PAPER_SIZES);
export type PaperSize = z.infer<typeof paperSizeSchema>;

export const PAPER_FORMATS = ["letter", "a4", "a3"] as const;
export const paperFormatSchema = z.enum(PAPER_FORMATS);
export type PaperFormat = z.infer<typeof paperFormatSchema>;

export const WEEK_STARTS = ["monday", "sunday"] as const;
export const weekStartSchema = z.enum(WEEK_STARTS);
export type WeekStart = z.infer<typeof weekStartSchema>;

export const GOAL_SHAPES = [
  "circle",
  "triangle",
  "diamond",
  "square",
  "star",
  "hexagon",
] as const;
export const goalShapeSchema = z.enum(GOAL_SHAPES);
export type GoalShape = z.infer<typeof goalShapeSchema>;

export const PALETTE_IDS = [
  "esmeralda_editorial",
  "terracota_editorial",
] as const;
export const paletteIdSchema = z.enum(PALETTE_IDS);
export type PaletteId = z.infer<typeof paletteIdSchema>;

export const LIFE_AREAS = [
  "health",
  "career",
  "finance",
  "relationships",
  "growth",
  "creativity",
] as const;
export const lifeAreaSchema = z.enum(LIFE_AREAS);
export type LifeArea = z.infer<typeof lifeAreaSchema>;

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidGregorianDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const parts = value.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (month < 1 || month > 12 || day < 1) return false;
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const maxDays = [
    31,
    isLeap ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];
  return maxDays !== undefined && day <= maxDays;
}

export const isoDateStringSchema = z
  .string()
  .regex(ISO_DATE_REGEX, "Date must use strict YYYY-MM-DD format")
  .refine(isValidGregorianDate, "Date must be a valid calendar date");
export type IsoDateString = z.infer<typeof isoDateStringSchema>;

export const uuidSchema = z.string().uuid();

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a 6-digit hex code");

export const areaStyleOverrideSchema = z.object({
  color: hexColorSchema,
  shape: goalShapeSchema,
});

export const themeConfigSchema = z.object({
  paletteId: paletteIdSchema.default("esmeralda_editorial"),
  showWeekNumbers: z.boolean().default(false),
  primary_color: hexColorSchema.optional(),
  accent_color: hexColorSchema.optional(),
  year_motto: z.string().trim().max(90).optional(),
  monthly_quotes: z.record(z.string(), z.string().trim().max(90)).optional(),
  areaOverrides: z
    .partialRecord(lifeAreaSchema, areaStyleOverrideSchema)
    .optional(),
});
export type ThemeConfig = z.infer<typeof themeConfigSchema>;

export const LOCALE_DEFAULTS: Record<
  Locale,
  { paperSize: PaperSize; weekStart: WeekStart }
> = {
  es: { paperSize: "letter", weekStart: "monday" },
  "pt-BR": { paperSize: "a4", weekStart: "sunday" },
};
