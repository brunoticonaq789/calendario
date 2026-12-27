import { Font } from "@react-pdf/renderer";

export const PDF_FONT_FAMILY = "Inter" as const;

let registeredSource: string | null = null;

/**
 * Registers static Inter Regular (400) and Bold (700) TrueType fonts.
 * Supports Spanish and Portuguese glyphs (á é í ó ú ñ ¿ ¡ ã õ ç â ê ô) and digits.
 *
 * - In the browser: pass nothing (defaults to "/fonts").
 * - In Node scripts: pass the absolute path to `public/fonts` (e.g. via path.resolve).
 */
export function registerPdfFonts(basePath: string = "/fonts"): void {
  if (registeredSource === basePath) {
    return;
  }

  const normalized = basePath.replace(/[\\/]+$/, "");
  const sep = normalized.includes("\\") ? "\\" : "/";

  Font.register({
    family: PDF_FONT_FAMILY,
    fonts: [
      {
        src: `${normalized}${sep}Inter-Regular.ttf`,
        fontWeight: 400,
      },
      {
        src: `${normalized}${sep}Inter-Bold.ttf`,
        fontWeight: 700,
      },
    ],
  });

  // Disable English-only hyphenation so Spanish and Portuguese words never break mid-syllable.
  Font.registerHyphenationCallback((word) => [word]);

  registeredSource = basePath;
}
