"use client";

import React, { useMemo } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { ActionBookDocument } from "./ActionBookDocument";
import { CalendarPdfDocument } from "./CalendarPdfDocument";
import { registerPdfFonts } from "./fonts";
import type { PdfCopy } from "./pdf-copy";

export interface PdfDownloadButtonProps {
  variant?: "calendar" | "actionBook";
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
  isWatermark: boolean;
  label: string;
  loadingLabel: string;
  fileName: string;
  className?: string;
}

/**
 * Lightweight client-only PDF download button supporting both:
 * - `variant="calendar"` (14-page A3 + 12 months + print guide)
 * - `variant="actionBook"` (Mini Libro "Mi Plan de Acción 2027")
 * Always load via `next/dynamic(..., { ssr: false })`.
 */
export default function PdfDownloadButton({
  variant = "calendar",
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
  isWatermark,
  label,
  loadingLabel,
  fileName,
  className,
}: PdfDownloadButtonProps) {
  registerPdfFonts("/fonts");

  const doc = useMemo(() => {
    if (variant === "actionBook") {
      return (
        <ActionBookDocument
          displayName={displayName}
          paperSize={paperSize}
          paletteId={paletteId}
          primaryColor={primaryColor}
          accentColor={accentColor}
          yearMotto={yearMotto}
          goals={goals}
          copy={copy}
          isWatermark={isWatermark}
        />
      );
    }

    return (
      <CalendarPdfDocument
        displayName={displayName}
        paperSize={paperSize}
        weekStart={weekStart}
        paletteId={paletteId}
        primaryColor={primaryColor}
        accentColor={accentColor}
        yearMotto={yearMotto}
        monthlyQuotes={monthlyQuotes}
        goals={goals}
        qrUrl={qrUrl}
        copy={copy}
        isWatermark={isWatermark}
      />
    );
  }, [
    variant,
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
    isWatermark,
  ]);

  return (
    <PDFDownloadLink
      document={doc}
      fileName={fileName}
      className={
        className ??
        "inline-flex items-center justify-center rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
      }
    >
      {({ loading }) => (loading ? loadingLabel : label)}
    </PDFDownloadLink>
  );
}
