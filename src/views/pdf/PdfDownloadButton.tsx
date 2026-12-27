"use client";

import React, { useMemo } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { CalendarPdfDocument } from "./CalendarPdfDocument";
import { registerPdfFonts } from "./fonts";
import type { PdfCopy } from "./pdf-copy";

export interface PdfDownloadButtonProps {
  displayName: string;
  paperSize: PaperSize;
  weekStart: WeekStart;
  paletteId: PaletteId;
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
 * Lightweight client-only PDF download button without embedding the iframe viewer.
 * Always load via `next/dynamic(..., { ssr: false })`.
 */
export default function PdfDownloadButton({
  displayName,
  paperSize,
  weekStart,
  paletteId,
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

  const doc = useMemo(
    () => (
      <CalendarPdfDocument
        displayName={displayName}
        paperSize={paperSize}
        weekStart={weekStart}
        paletteId={paletteId}
        goals={goals}
        qrUrl={qrUrl}
        copy={copy}
        isWatermark={isWatermark}
      />
    ),
    [displayName, paperSize, weekStart, paletteId, goals, qrUrl, copy, isWatermark]
  );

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
