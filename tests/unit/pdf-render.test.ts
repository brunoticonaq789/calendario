import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import { buildSampleGoals } from "@/core/templates";
import { ActionBookDocument } from "@/views/pdf/ActionBookDocument";
import { CalendarPdfDocument } from "@/views/pdf/CalendarPdfDocument";
import { registerPdfFonts } from "@/views/pdf/fonts";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

function countPages(buf: Buffer): number {
  return (buf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
}

describe("vector PDF rendering (Phase D)", () => {
  it("renders exact 14-page Calendars and Mini Libros (ES/Letter & PT-BR/A4) into tmp/", async () => {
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

    const esCopy = buildPdfCopy("es", esMessages);
    const ptCopy = buildPdfCopy("pt-BR", ptMessages);

    const esGoals = buildSampleGoals("es");
    const ptGoals = [
      ...buildSampleGoals("pt-BR"),
      // Add one custom goal without template_id to verify "3 primeiros passos" + "Plano B" card
      {
        id: "custom-pt-1",
        area: "career" as const,
        kind: "milestone" as const,
        title: "Publicar curso introdutório online",
        start_date: "2027-08-25" as const,
        rule_config: {
          short_label: "Publicar curso",
          why: "Compartilhar experiência prática e gerar nova renda.",
        },
      },
    ];

    // 1) ES Calendar (strictly 14 pages, Esmeralda + Dorado suave)
    const esCalBuf = await renderToBuffer(
      React.createElement(CalendarPdfDocument, {
        displayName: "Sofía Méndez · ¿Año 2027? ¡Sí!",
        paperSize: "letter",
        weekStart: "monday",
        paletteId: "esmeralda_editorial",
        primaryColor: "#065F46",
        accentColor: "#B08A3A",
        goals: esGoals,
        qrUrl: "https://calendariometas2027.app/es/pdf-preview",
        copy: esCopy,
        isWatermark: false,
      }) as Parameters<typeof renderToBuffer>[0]
    );
    expect(esCalBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(countPages(esCalBuf)).toBe(14);
    fs.writeFileSync(path.join(outDir, "calendario-2027-es-letter.pdf"), esCalBuf);

    // 2) PT-BR Calendar (strictly 14 pages, Terracota + Oliva, watermarked)
    const ptCalBuf = await renderToBuffer(
      React.createElement(CalendarPdfDocument, {
        displayName: "João Conceição · Edição 2027",
        paperSize: "a4",
        weekStart: "sunday",
        paletteId: "terracota_editorial",
        primaryColor: "#7C3422",
        accentColor: "#5F6F4A",
        goals: ptGoals,
        qrUrl: "https://calendariometas2027.app/pt-BR/pdf-preview",
        copy: ptCopy,
        isWatermark: true,
      }) as Parameters<typeof renderToBuffer>[0]
    );
    expect(ptCalBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(countPages(ptCalBuf)).toBe(14);
    fs.writeFileSync(
      path.join(outDir, "calendario-2027-pt-BR-a4-watermark.pdf"),
      ptCalBuf
    );

    // 3) ES Mini Libro "Mi Plan de Acción 2027"
    const esBookBuf = await renderToBuffer(
      React.createElement(ActionBookDocument, {
        displayName: "Sofía Méndez · ¿Año 2027? ¡Sí!",
        paperSize: "letter",
        paletteId: "esmeralda_editorial",
        primaryColor: "#065F46",
        accentColor: "#B08A3A",
        goals: esGoals,
        copy: esCopy,
        isWatermark: false,
      }) as Parameters<typeof renderToBuffer>[0]
    );
    expect(esBookBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(countPages(esBookBuf)).toBeGreaterThanOrEqual(5);
    fs.writeFileSync(path.join(outDir, "plan-accion-2027-es-letter.pdf"), esBookBuf);

    // 4) PT-BR Mini Libro "Meu Plano de Ação 2027" (with watermark & custom goal card)
    const ptBookBuf = await renderToBuffer(
      React.createElement(ActionBookDocument, {
        displayName: "João Conceição · Edição 2027",
        paperSize: "a4",
        paletteId: "terracota_editorial",
        primaryColor: "#7C3422",
        accentColor: "#5F6F4A",
        goals: ptGoals,
        copy: ptCopy,
        isWatermark: true,
      }) as Parameters<typeof renderToBuffer>[0]
    );
    expect(ptBookBuf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(countPages(ptBookBuf)).toBeGreaterThanOrEqual(5);
    fs.writeFileSync(
      path.join(outDir, "plan-accion-2027-pt-BR-a4-watermark.pdf"),
      ptBookBuf
    );
  }, 45_000);
});
