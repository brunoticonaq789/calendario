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
  primaryColor?: string;
  accentColor?: string;
  yearMotto?: string;
  monthlyQuotes?: Record<string, string>;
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
  primaryColor,
  accentColor,
  yearMotto,
  monthlyQuotes,
  goals,
  qrUrl,
  copy,
  isWatermark = false,
}: CalendarPdfDocumentProps) {
  const cleanName = displayName.trim() || copy.brand;

  return (
    <Document
      title={`${copy.brand} — ${cleanName}`}
      author={copy.brand}
      subject={yearMotto?.trim() || `${copy.brand} 2027`}
      keywords={`2027, ${paperSize}, ${copy.locale}`}
      creator="Calendario de Metas 2027"
      language={copy.locale}
    >
      <AnnualPoster
        displayName={cleanName}
        weekStart={weekStart}
        paletteId={paletteId}
        primaryColor={primaryColor}
        accentColor={accentColor}
        yearMotto={yearMotto}
        goals={goals}
        qrUrl={qrUrl}
        copy={copy}
        isWatermark={isWatermark}
      />
      <MonthlyPack
        displayName={cleanName}
        paperSize={paperSize}
        weekStart={weekStart}
        paletteId={paletteId}
        primaryColor={primaryColor}
        accentColor={accentColor}
        monthlyQuotes={monthlyQuotes}
        goals={goals}
        copy={copy}
        isWatermark={isWatermark}
      />
      <PrintGuidePage
        paperSize={paperSize}
        paletteId={paletteId}
        primaryColor={primaryColor}
        accentColor={accentColor}
        copy={copy}
      />
    </Document>
  );
}