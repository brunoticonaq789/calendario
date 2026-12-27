import React from "react";
import { Document } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { AnnualPoster } from "./AnnualPoster";
import { MonthlyPack } from "./MonthlyPack";
import type { PdfCopy } from "./pdf-copy";
import { PrintGuidePage } from "./PrintGuidePage";

export interface CalendarPdfDocumentProps {
  displayName: string;
  paperSize: PaperSize;
  weekStart: WeekStart;
  paletteId: PaletteId;
  goals: readonly CalendarGoalInput[];
  qrUrl: string;
  copy: PdfCopy;
  isWatermark?: boolean;
}

/**
 * Full 14-page vector PDF document:
 * - Page 1: A3 Annual Poster (297 × 420 mm exact)
 * - Pages 2–13: 12 Monthly sheets (true Letter or true A4)
 * - Page 14: Bilingual Print Guide
 */
export function CalendarPdfDocument({
  displayName,
  paperSize,
  weekStart,
  paletteId,
  goals,
  qrUrl,
  copy,
  isWatermark = false,
}: CalendarPdfDocumentProps) {
  return (
    <Document
      title={`${copy.brand} — ${displayName}`}
      author={copy.brand}
      creator="Calendario de Metas 2027"
      language={copy.locale}
    >
      <AnnualPoster
        displayName={displayName}
        weekStart={weekStart}
        paletteId={paletteId}
        goals={goals}
        qrUrl={qrUrl}
        copy={copy}
        isWatermark={isWatermark}
      />
      <MonthlyPack
        displayName={displayName}
        paperSize={paperSize}
        weekStart={weekStart}
        paletteId={paletteId}
        goals={goals}
        copy={copy}
        isWatermark={isWatermark}
      />
      <PrintGuidePage
        paperSize={paperSize}
        paletteId={paletteId}
        copy={copy}
      />
    </Document>
  );
}
