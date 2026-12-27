import type {
  GoalShape,
  LifeArea,
  PaletteId,
} from "@/models/schemas/common.schema";

export interface AreaVisual {
  readonly color: string;
  readonly shape: GoalShape;
  readonly tintBg: string;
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
 * Exactly 2 print-safe palettes (no neon RGB values).
 * Primary palette: `esmeralda_editorial` (pure white, #065F46 header, #059669 accent).
 * Each life area is uniquely identified by 1 print-safe color + 1 SVG geometric shape.
 */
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
    areas: {
      health: { color: "#059669", tintBg: "#E6F4EF", shape: "circle" },
      finance: { color: "#B45309", tintBg: "#FBF1E3", shape: "diamond" },
      career: { color: "#1E3A5F", tintBg: "#EBF0F6", shape: "square" },
      relationships: { color: "#9F3A38", tintBg: "#F7EBEB", shape: "star" },
      growth: { color: "#5B3E7A", tintBg: "#F1ECF6", shape: "triangle" },
      creativity: { color: "#0E6470", tintBg: "#E8F3F5", shape: "hexagon" },
    },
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
    accent: "#B55A3C",
    areas: {
      health: { color: "#3D6E59", tintBg: "#E9F1ED", shape: "circle" },
      finance: { color: "#A67628", tintBg: "#F6EFE2", shape: "diamond" },
      career: { color: "#355070", tintBg: "#EBF0F5", shape: "square" },
      relationships: { color: "#B55A3C", tintBg: "#F6ECE8", shape: "star" },
      growth: { color: "#6D5478", tintBg: "#F1ECF3", shape: "triangle" },
      creativity: { color: "#37707D", tintBg: "#E9F2F4", shape: "hexagon" },
    },
  },
} as const;

export const DEFAULT_PALETTE_ID: PaletteId = "esmeralda_editorial";

export function getPalette(paletteId: PaletteId): PrintPalette {
  return PRINT_PALETTES[paletteId];
}

export function getAreaVisual(
  paletteId: PaletteId,
  area: LifeArea
): AreaVisual {
  return PRINT_PALETTES[paletteId].areas[area];
}
