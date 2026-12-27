"use client";

import React, { useMemo } from "react";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { CalendarPdfDocument } from "./CalendarPdfDocument";
import { registerPdfFonts } from "./fonts";
import type { PdfCopy } from "./pdf-copy";

export interface PdfPreviewClientProps {
  displayName: string;
  paperSize: PaperSize;
  weekStart: WeekStart;
  paletteId: PaletteId;
  goals: readonly CalendarGoalInput[];
  qrUrl: string;
  copy: PdfCopy;
  isWatermark: boolean;
  downloadLabel: string;
  generatingLabel: string;
  fileName: string;
}

/**
 * Strictly client-only PDF viewer + download button.
 * Always load via `next/dynamic(..., { ssr: false })`.
 */
export default function PdfPreviewClient({
  displayName,
  paperSize,
  weekStart,
  paletteId,
  goals,
  qrUrl,
  copy,
  isWatermark,
  downloadLabel,
  generatingLabel,
  fileName,
}: PdfPreviewClientProps) {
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
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <PDFDownloadLink
          document={doc}
          fileName={fileName}
          className="inline-flex items-center justify-center rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          {({ loading }) => (loading ? generatingLabel : downloadLabel)}
        </PDFDownloadLink>
      </div>

      <div className="h-[78vh] w-full overflow-hidden rounded-lg border border-neutral-300 bg-neutral-100 shadow-sm">
        <PDFViewer width="100%" height="100%" showToolbar>
          {doc}
        </PDFViewer>
      </div>
    </div>
  );
}
