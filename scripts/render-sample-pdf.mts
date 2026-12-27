import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToFile } from "@react-pdf/renderer";
import { buildSampleGoals } from "@/core/templates";
import { ActionBookDocument } from "@/views/pdf/ActionBookDocument";
import { CalendarPdfDocument } from "@/views/pdf/CalendarPdfDocument";
import { registerPdfFonts } from "@/views/pdf/fonts";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

async function renderPair(options: {
  locale: "es" | "pt-BR";
  paperSize: "letter" | "a4";
  weekStart: "monday" | "sunday";
  paletteId: "esmeralda_editorial" | "terracota_editorial";
  primaryColor: string;
  accentColor: string;
  displayName: string;
  isWatermark: boolean;
  calendarOut: string;
  bookOut: string;
}) {
  const messagesPath = path.join(ROOT, "messages", `${options.locale}.json`);
  const messages = JSON.parse(
    fs.readFileSync(messagesPath, "utf8")
  ) as RawLocaleMessages;

  const copy = buildPdfCopy(options.locale, messages);
  const goals = buildSampleGoals(options.locale);

  const calElement = React.createElement(CalendarPdfDocument, {
    displayName: options.displayName,
    paperSize: options.paperSize,
    weekStart: options.weekStart,
    paletteId: options.paletteId,
    primaryColor: options.primaryColor,
    accentColor: options.accentColor,
    goals,
    qrUrl: `https://calendariometas2027.app/${options.locale}/pdf-preview`,
    copy,
    isWatermark: options.isWatermark,
  });

  await renderToFile(
    calElement as Parameters<typeof renderToFile>[0],
    options.calendarOut
  );

  const bookElement = React.createElement(ActionBookDocument, {
    displayName: options.displayName,
    paperSize: options.paperSize,
    paletteId: options.paletteId,
    primaryColor: options.primaryColor,
    accentColor: options.accentColor,
    goals,
    copy,
    isWatermark: options.isWatermark,
  });

  await renderToFile(
    bookElement as Parameters<typeof renderToFile>[0],
    options.bookOut
  );

  const calStat = fs.statSync(options.calendarOut);
  const bookStat = fs.statSync(options.bookOut);
  console.log(
    `Rendered ${path.relative(ROOT, options.calendarOut)} (${(calStat.size / 1024).toFixed(1)} KB)`
  );
  console.log(
    `Rendered ${path.relative(ROOT, options.bookOut)} (${(bookStat.size / 1024).toFixed(1)} KB)`
  );
}

async function main() {
  const fontsDir = path.join(ROOT, "public", "fonts");
  const outDir = path.join(ROOT, "tmp");
  fs.mkdirSync(outDir, { recursive: true });

  registerPdfFonts(fontsDir);

  await renderPair({
    locale: "es",
    paperSize: "letter",
    weekStart: "monday",
    paletteId: "esmeralda_editorial",
    primaryColor: "#065F46",
    accentColor: "#B08A3A",
    displayName: "Sofía Méndez · ¿Año 2027? ¡Sí!",
    isWatermark: false,
    calendarOut: path.join(outDir, "calendario-2027-es-letter.pdf"),
    bookOut: path.join(outDir, "plan-accion-2027-es-letter.pdf"),
  });

  await renderPair({
    locale: "pt-BR",
    paperSize: "a4",
    weekStart: "sunday",
    paletteId: "terracota_editorial",
    primaryColor: "#7C3422",
    accentColor: "#5F6F4A",
    displayName: "João Conceição · Edição 2027",
    isWatermark: true,
    calendarOut: path.join(outDir, "calendario-2027-pt-BR-a4-watermark.pdf"),
    bookOut: path.join(outDir, "plan-accion-2027-pt-BR-a4-watermark.pdf"),
  });
}

await main();
