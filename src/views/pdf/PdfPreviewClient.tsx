"use client";

import React, { useMemo } from "react";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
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

export interface PdfPreviewClientProps {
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
  downloadLabel: string;
  actionBookLabel?: string;
  actionBookFileName?: string;
  generatingLabel: string;
  fileName: string;
}

/**
 * Strictly client-only PDF viewer + separate download buttons for Calendar and Action Book.
 * Always load via `next/dynamic(..., { ssr: false })`.
 */
export default function PdfPreviewClient({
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
  downloadLabel,
  actionBookLabel,
  actionBookFileName,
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
        primaryColor={primaryColor}
        accentColor={accentColor}
        yearMotto={yearMotto}
        monthlyQuotes={monthlyQuotes}
        goals={goals}
        qrUrl={qrUrl}
        copy={copy}
        isWatermark={isWatermark}
      />
    ),
    [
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
    ]
  );

  const actionBookDoc = useMemo(
    () => (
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
    ),
    [
      displayName,
      paperSize,
      paletteId,
      primaryColor,
      accentColor,
      yearMotto,
      goals,
      copy,
      isWatermark,
    ]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap justify-end gap-2.5">
        <PDFDownloadLink
          document={doc}
          fileName={fileName}
          className="inline-flex items-center justify-center rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          {({ loading }) => (loading ? generatingLabel : downloadLabel)}
        </PDFDownloadLink>

        {actionBookLabel && actionBookFileName ? (
          <PDFDownloadLink
            document={actionBookDoc}
            fileName={actionBookFileName}
            className="inline-flex items-center justify-center rounded-md border border-emerald-800 bg-white px-4 py-2 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
          >
            {({ loading }) => (loading ? generatingLabel : actionBookLabel)}
          </PDFDownloadLink>
        ) : null}
      </div>

      <div className="h-[78vh] w-full overflow-hidden rounded-lg border border-neutral-300 bg-neutral-100 shadow-sm">
        <PDFViewer width="100%" height="100%" showToolbar>
          {doc}
        </PDFViewer>
      </div>
    </div>
  );
}
