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
  readonly ink: string;
  readonly mutedInk: string;
  readonly gridLine: string;
  readonly accent: string;
  readonly areas: Record<LifeArea, AreaVisual>;
}

/**
 * Exactly 2 print-safe palettes (no neon RGB values).
 * Each life area is uniquely identified by 1 print-safe color + 1 SVG geometric shape.
 */
export const PRINT_PALETTES: Record<PaletteId, PrintPalette> = {
  terracota_editorial: {
    id: "terracota_editorial",
    name: {
      es: "Terracota Editorial",
      "pt-BR": "Terracota Editorial",
    },
    paperBg: "#FFFFFF",
    ink: "#262321",
    mutedInk: "#6B635C",
    gridLine: "#D9D2C9",
    accent: "#B55A3C",
    areas: {
      health: { color: "#4A7C64", tintBg: "#EAF1ED", shape: "circle" },
      career: { color: "#3D5A80", tintBg: "#EBF0F5", shape: "square" },
      finance: { color: "#B08234", tintBg: "#F7F0E2", shape: "diamond" },
      relationships: { color: "#B55A3C", tintBg: "#F6ECE8", shape: "star" },
      growth: { color: "#6D5478", tintBg: "#F1ECF3", shape: "triangle" },
      creativity: { color: "#3F7885", tintBg: "#E9F2F4", shape: "hexagon" },
    },
  },
  botanico_mineral: {
    id: "botanico_mineral",
    name: {
      es: "Botánico Mineral",
      "pt-BR": "Botânico Mineral",
    },
    paperBg: "#FFFFFF",
    ink: "#1E2623",
    mutedInk: "#5A6661",
    gridLine: "#CDD5D1",
    accent: "#356153",
    areas: {
      health: { color: "#356153", tintBg: "#E8F0ED", shape: "circle" },
      career: { color: "#384E6B", tintBg: "#EAEFF4", shape: "square" },
      finance: { color: "#8C6D38", tintBg: "#F4EFE5", shape: "diamond" },
      relationships: { color: "#9C5555", tintBg: "#F5EAEA", shape: "star" },
      growth: { color: "#5C6B43", tintBg: "#EFF2E9", shape: "triangle" },
      creativity: { color: "#4E6A73", tintBg: "#ECF1F3", shape: "hexagon" },
    },
  },
} as const;

export const DEFAULT_PALETTE_ID: PaletteId = "terracota_editorial";

export function getPalette(paletteId: PaletteId): PrintPalette {
  return PRINT_PALETTES[paletteId];
}

export function getAreaVisual(
  paletteId: PaletteId,
  area: LifeArea
): AreaVisual {
  return PRINT_PALETTES[paletteId].areas[area];
}
