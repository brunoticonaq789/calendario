/**
 * Pure color math helpers for print-safe 2-tone themes and WCAG contrast.
 * Zero external dependencies.
 */

export interface RgbColor {
  readonly r: number; // 0..255
  readonly g: number; // 0..255
  readonly b: number; // 0..255
}

export interface HslColor {
  readonly h: number; // 0..360
  readonly s: number; // 0..1
  readonly l: number; // 0..1
}

const HEX_PATTERN = /^#?([0-9a-fA-F]{6})$/;

export function normalizeHex(hex: string, fallback: string = "#065F46"): string {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match) {
    return fallback.toUpperCase();
  }
  return `#${(match[1] as string).toUpperCase()}`;
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex);
  const value = parseInt(norm.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (c: number) => clampByte(c).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l };
  }

  const s =
    l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

  let h: number;
  if (max === rn) {
    h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) / 6;
  } else if (max === gn) {
    h = ((bn - rn) / delta + 2) / 6;
  } else {
    h = ((rn - gn) / delta + 4) / 6;
  }

  return { h: h * 360, s, l };
}

function hueToRgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = ((h % 360) + 360) % 360 / 360;

  return {
    r: hueToRgb(p, q, hk + 1 / 3) * 255,
    g: hueToRgb(p, q, hk) * 255,
    b: hueToRgb(p, q, hk - 1 / 3) * 255,
  };
}

/**
 * WCAG 2.1 relative luminance (0 = black, 1 = white).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * WCAG 2.1 contrast ratio between two hex colors (1..21).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Returns `#FFFFFF` or `#111827` depending on which achieves higher WCAG contrast
 * against the supplied background hex color.
 */
export function getReadableTextColor(bgHex: string): "#FFFFFF" | "#111827" {
  const whiteRatio = getContrastRatio(bgHex, "#FFFFFF");
  const darkRatio = getContrastRatio(bgHex, "#111827");
  return whiteRatio >= darkRatio ? "#FFFFFF" : "#111827";
}

/**
 * Smooths neon RGB saturations and overly pale/washed tones into a CMYK-friendly
 * print-safe hex color without external dependencies.
 */
export function clampPrintSafeColor(hex: string): string {
  const norm = normalizeHex(hex);
  const hsl = rgbToHsl(hexToRgb(norm));
  const clampedS = Math.min(hsl.s, 0.68);
  const clampedL = Math.max(0.16, Math.min(0.68, hsl.l));
  return rgbToHex(hslToRgb({ h: hsl.h, s: clampedS, l: clampedL }));
}

/**
 * Blends two hex colors (`weight` = proportion of `hexA` from 0 to 1).
 */
export function mixColors(hexA: string, hexB: string, weight: number): string {
  const w = Math.max(0, Math.min(1, weight));
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex({
    r: a.r * w + b.r * (1 - w),
    g: a.g * w + b.g * (1 - w),
    b: a.b * w + b.b * (1 - w),
  });
}

/**
 * Creates a soft light tint over pure white paper for editorial bands.
 */
export function makePaperTint(hex: string, strength: number = 0.08): string {
  return mixColors(hex, "#FFFFFF", strength);
}
