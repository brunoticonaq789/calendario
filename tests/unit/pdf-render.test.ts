import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import { buildSampleGoals } from "@/core/templates";
import { CalendarPdfDocument } from "@/views/pdf/CalendarPdfDocument";
import { registerPdfFonts } from "@/views/pdf/fonts";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

describe("vector PDF rendering", () => {
  it("renders 14-page ES/Letter/Monday and PT-BR/A4/Sunday sample PDFs into tmp/", async () => {
    const root = process.cwd();
    const outDir = path.join(root, "tmp");
    fs.mkdirSync(outDir, { recursive: true });

    registerPdfFonts(path.join(root, "public", "fonts"));

    const esMessages = JSON.parse(
      fs.readFileSync(path.join(root, "messages", "es.json"), "utf8")
    ) as RawLocaleMessages;
    const ptMessages = JSON.parse(
      fs.readFileSync(path.join(root, "messages", "pt-BR.json"), "utf8")
    ) as RawLocaleMessages;

    const esElement = React.createElement(CalendarPdfDocument, {
      displayName: "Sofía Méndez · ¿Año 2027? ¡Sí!",
      paperSize: "letter",
      weekStart: "monday",
      paletteId: "esmeralda_editorial",
      goals: buildSampleGoals("es"),
      qrUrl: "https://calendariometas2027.app/es/pdf-preview",
      copy: buildPdfCopy("es", esMessages),
      isWatermark: false,
    });

    const esBuf = await renderToBuffer(
      esElement as Parameters<typeof renderToBuffer>[0]
    );
    expect(esBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(esBuf.length).toBeGreaterThan(20_000);
    // Count PDF /Type /Page objects (excluding /Pages)
    const esPageCount = (esBuf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
    expect(esPageCount).toBe(14);
    fs.writeFileSync(path.join(outDir, "calendario-2027-es-letter.pdf"), esBuf);

    const ptElement = React.createElement(CalendarPdfDocument, {
      displayName: "João Conceição · Edição 2027",
      paperSize: "a4",
      weekStart: "sunday",
      paletteId: "esmeralda_editorial",
      goals: buildSampleGoals("pt-BR"),
      qrUrl: "https://calendariometas2027.app/pt-BR/pdf-preview",
      copy: buildPdfCopy("pt-BR", ptMessages),
      isWatermark: true,
    });

    const ptBuf = await renderToBuffer(
      ptElement as Parameters<typeof renderToBuffer>[0]
    );
    expect(ptBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(ptBuf.length).toBeGreaterThan(20_000);
    const ptPageCount = (ptBuf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
    expect(ptPageCount).toBe(14);
    fs.writeFileSync(
      path.join(outDir, "calendario-2027-pt-BR-a4-watermark.pdf"),
      ptBuf
    );
  }, 30_000);
});
