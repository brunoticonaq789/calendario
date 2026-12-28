import {
  clampPrintSafeColor,
  getReadableTextColor,
  makePaperTint,
  mixColors,
} from "@/core/color-utils";
import type {
  GoalShape,
  LifeArea,
  PaletteId,
  ThemeConfig,
} from "@/models/schemas/common.schema";

export interface AreaVisual {
  readonly color: string;
  readonly shape: GoalShape;
  readonly tintBg: string;
}

export interface CosmicAreaVisual {
  readonly glow: string;
  readonly stroke: string;
  readonly pendingStroke: string;
  readonly fillApproved: string;
  readonly fillPending: string;
}

export interface PrintPalette {
  readonly id: PaletteId;
  readonly name: Record<"es" | "pt-BR", string>;
  readonly paperBg: string;
  readonly headerBg: string;
  readonly headerInk: string;
  readonly headerMuted: string;
  readonly ink: string;
  readonly mutedInk: string;
  readonly subtleBg: string;
  readonly gridLine: string;
  readonly accent: string;
  readonly areas: Record<LifeArea, AreaVisual>;
}

/**
 * Fixed 6 print-safe life area colors + unique SVG shapes.
 * Kept independent of the 2-tone structural theme so areas remain distinguishable.
 */
export const FIXED_AREA_VISUALS: Record<LifeArea, AreaVisual> = {
  health: { color: "#059669", tintBg: "#E6F4EF", shape: "circle" },
  finance: { color: "#B45309", tintBg: "#FBF1E3", shape: "diamond" },
  career: { color: "#1E3A5F", tintBg: "#EBF0F6", shape: "square" },
  relationships: { color: "#9F3A38", tintBg: "#F7EBEB", shape: "star" },
  growth: { color: "#5B3E7A", tintBg: "#F1ECF6", shape: "triangle" },
  creativity: { color: "#0E6470", tintBg: "#E8F3F5", shape: "hexagon" },
} as const;

/**
 * Luminous web-only palette for the futuristic/cosmic UI and Phase 2 hexagons.
 * Never used inside the printable PDF so toner usage and contrast stay safe.
 */
export const COSMIC_AREA_VISUALS: Record<LifeArea, CosmicAreaVisual> = {
  health: {
    glow: "#34D399",
    stroke: "#10B981",
    pendingStroke: "#FBBF24",
    fillApproved: "rgba(16, 185, 129, 0.35)",
    fillPending: "rgba(251, 191, 36, 0.22)",
  },
  finance: {
    glow: "#FBBF24",
    stroke: "#F59E0B",
    pendingStroke: "#FDE68A",
    fillApproved: "rgba(245, 158, 11, 0.35)",
    fillPending: "rgba(253, 230, 138, 0.2)",
  },
  career: {
    glow: "#38BDF8",
    stroke: "#0EA5E9",
    pendingStroke: "#FBBF24",
    fillApproved: "rgba(14, 165, 233, 0.35)",
    fillPending: "rgba(251, 191, 36, 0.22)",
  },
  relationships: {
    glow: "#FB7185",
    stroke: "#F43F5E",
    pendingStroke: "#FBBF24",
    fillApproved: "rgba(244, 63, 94, 0.35)",
    fillPending: "rgba(251, 191, 36, 0.22)",
  },
  growth: {
    glow: "#A78BFA",
    stroke: "#8B5CF6",
    pendingStroke: "#FBBF24",
    fillApproved: "rgba(139, 92, 246, 0.38)",
    fillPending: "rgba(251, 191, 36, 0.22)",
  },
  creativity: {
    glow: "#22D3EE",
    stroke: "#06B6D4",
    pendingStroke: "#FBBF24",
    fillApproved: "rgba(6, 182, 212, 0.35)",
    fillPending: "rgba(251, 191, 36, 0.22)",
  },
} as const;

export interface StructuralThemePreset {
  readonly id: string;
  readonly paletteId: PaletteId;
  readonly name: Record<"es" | "pt-BR", string>;
  readonly primaryColor: string;
  readonly accentColor: string;
}

/**
 * 6 one-click print-safe 2-tone structural combinations (header, 2027, Q1-Q4, dividers, accents).
 */
export const STRUCTURAL_THEME_PRESETS: readonly StructuralThemePreset[] = [
  {
    id: "esmeralda_base",
    paletteId: "esmeralda_editorial",
    name: {
      es: "Esmeralda Editorial",
      "pt-BR": "Esmeralda Editorial",
    },
    primaryColor: "#065F46",
    accentColor: "#059669",
  },
  {
    id: "esmeralda_dorado",
    paletteId: "esmeralda_editorial",
    name: {
      es: "Esmeralda + Dorado suave",
      "pt-BR": "Esmeralda + Dourado suave",
    },
    primaryColor: "#065F46",
    accentColor: "#B08A3A",
  },
  {
    id: "esmeralda_grafito",
    paletteId: "esmeralda_editorial",
    name: {
      es: "Esmeralda + Grafito",
      "pt-BR": "Esmeralda + Grafite",
    },
    primaryColor: "#065F46",
    accentColor: "#4B5563",
  },
  {
    id: "pizarra_coral",
    paletteId: "esmeralda_editorial",
    name: {
      es: "Azul pizarra + Coral",
      "pt-BR": "Azul ardósia + Coral",
    },
    primaryColor: "#1E3A5F",
    accentColor: "#B04E3A",
  },
  {
    id: "terracota_oliva",
    paletteId: "terracota_editorial",
    name: {
      es: "Terracota + Oliva",
      "pt-BR": "Terracota + Oliva",
    },
    primaryColor: "#7C3422",
    accentColor: "#5F6F4A",
  },
  {
    id: "borgona_arena",
    paletteId: "terracota_editorial",
    name: {
      es: "Borgoña + Arena",
      "pt-BR": "Borgonha + Areia",
    },
    primaryColor: "#6B2737",
    accentColor: "#A9895B",
  },
] as const;

export const PRINT_PALETTES: Record<PaletteId, PrintPalette> = {
  esmeralda_editorial: {
    id: "esmeralda_editorial",
    name: {
      es: "Esmeralda Editorial",
      "pt-BR": "Esmeralda Editorial",
    },
    paperBg: "#FFFFFF",
    headerBg: "#065F46",
    headerInk: "#FFFFFF",
    headerMuted: "#A7D7C5",
    ink: "#18211E",
    mutedInk: "#52605B",
    subtleBg: "#F3F7F5",
    gridLine: "#CBD5D1",
    accent: "#059669",
    areas: FIXED_AREA_VISUALS,
  },
  terracota_editorial: {
    id: "terracota_editorial",
    name: {
      es: "Terracota Editorial",
      "pt-BR": "Terracota Editorial",
    },
    paperBg: "#FFFFFF",
    headerBg: "#7C3422",
    headerInk: "#FFFFFF",
    headerMuted: "#EBCFC7",
    ink: "#262321",
    mutedInk: "#6B635C",
    subtleBg: "#F7F3F0",
    gridLine: "#D9D2C9",
    accent: "#5F6F4A",
    areas: FIXED_AREA_VISUALS,
  },
} as const;

export const DEFAULT_PALETTE_ID: PaletteId = "esmeralda_editorial";

export interface ResolvedTheme extends PrintPalette {
  readonly accentInk: "#FFFFFF" | "#111827";
  readonly accentTint: string;
  readonly primaryTint: string;
}

export function getPalette(paletteId: PaletteId): PrintPalette {
  return PRINT_PALETTES[paletteId];
}

export function getAreaVisual(
  paletteId: PaletteId,
  area: LifeArea
): AreaVisual {
  return PRINT_PALETTES[paletteId].areas[area];
}

export function resolveTheme(
  paletteId: PaletteId,
  overrides?: Pick<ThemeConfig, "primary_color" | "accent_color">
): ResolvedTheme {
  const base = getPalette(paletteId);
  const headerBg = overrides?.primary_color
    ? clampPrintSafeColor(overrides.primary_color)
    : base.headerBg;
  const accent = overrides?.accent_color
    ? clampPrintSafeColor(overrides.accent_color)
    : base.accent;

  const headerInk = getReadableTextColor(headerBg);
  const accentInk = getReadableTextColor(accent);
  const headerMuted = mixColors(headerInk, headerBg, 0.78);
  const primaryTint = makePaperTint(headerBg, 0.06);
  const accentTint = makePaperTint(accent, 0.1);
  const gridLine = mixColors(headerBg, "#D4D8D6", 0.16);

  return {
    ...base,
    headerBg,
    headerInk,
    headerMuted,
    accent,
    accentInk,
    subtleBg: primaryTint,
    primaryTint,
    accentTint,
    gridLine,
    areas: FIXED_AREA_VISUALS,
  };
}