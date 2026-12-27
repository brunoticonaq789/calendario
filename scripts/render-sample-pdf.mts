import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToFile } from "@react-pdf/renderer";
import { buildSampleGoals } from "@/core/templates";
import { CalendarPdfDocument } from "@/views/pdf/CalendarPdfDocument";
import { registerPdfFonts } from "@/views/pdf/fonts";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

async function renderSample(options: {
  locale: "es" | "pt-BR";
  paperSize: "letter" | "a4";
  weekStart: "monday" | "sunday";
  paletteId: "esmeralda_editorial" | "terracota_editorial";
  displayName: string;
  isWatermark: boolean;
  outputFile: string;
}) {
  const messagesPath = path.join(ROOT, "messages", `${options.locale}.json`);
  const messages = JSON.parse(
    fs.readFileSync(messagesPath, "utf8")
  ) as RawLocaleMessages;

  const copy = buildPdfCopy(options.locale, messages);
  const goals = buildSampleGoals(options.locale);

  const element = React.createElement(CalendarPdfDocument, {
    displayName: options.displayName,
    paperSize: options.paperSize,
    weekStart: options.weekStart,
    paletteId: options.paletteId,
    goals,
    qrUrl: `https://calendariometas2027.app/${options.locale}/pdf-preview`,
    copy,
    isWatermark: options.isWatermark,
  });

  await renderToFile(
    element as Parameters<typeof renderToFile>[0],
    options.outputFile
  );
  const stat = fs.statSync(options.outputFile);
  console.log(
    `Rendered ${path.relative(ROOT, options.outputFile)} (${(stat.size / 1024).toFixed(1)} KB)`
  );
}

async function main() {
  const fontsDir = path.join(ROOT, "public", "fonts");
  const outDir = path.join(ROOT, "tmp");
  fs.mkdirSync(outDir, { recursive: true });

  registerPdfFonts(fontsDir);

  await renderSample({
    locale: "es",
    paperSize: "letter",
    weekStart: "monday",
    paletteId: "esmeralda_editorial",
    displayName: "Sofía Méndez · ¿Año 2027? ¡Sí!",
    isWatermark: false,
    outputFile: path.join(outDir, "calendario-2027-es-letter.pdf"),
  });

  await renderSample({
    locale: "pt-BR",
    paperSize: "a4",
    weekStart: "sunday",
    paletteId: "esmeralda_editorial",
    displayName: "João Conceição · Edição 2027",
    isWatermark: true,
    outputFile: path.join(outDir, "calendario-2027-pt-BR-a4-watermark.pdf"),
  });
}

await main();
