"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import {
  buildPdfCacheKey,
  isPreviewStale,
  PdfBlobCache,
  shouldShowWatermark,
  type PdfVariant,
} from "@/core/pdf-cache";
import type {
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";
import { ActionBookDocument } from "./ActionBookDocument";
import { CalendarPdfDocument } from "./CalendarPdfDocument";
import { registerPdfFonts } from "./fonts";
import type { PdfCopy } from "./pdf-copy";

export interface PdfPreviewLabels {
  tabCalendar?: string;
  tabActionBook?: string;
  staleBanner?: string;
  refreshBtn?: string;
  refreshing?: string;
  actionBookIdleTitle?: string;
  actionBookIdleDesc?: string;
  actionBookGenerateBtn?: string;
  watermarkBadge?: string;
  cleanBadge?: string;
  errorText?: string;
}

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
  isPremium?: boolean;
  downloadLabel: string;
  actionBookLabel?: string;
  actionBookFileName?: string;
  generatingLabel: string;
  fileName: string;
  labels?: PdfPreviewLabels;
}

interface VariantRenderState {
  url: string | null;
  key: string | null;
  loading: boolean;
  error: boolean;
}

/**
 * Strictly client-only embedded PDF preview with:
 * - Explicit refresh ("Actualizar vista previa") instead of re-rendering per keystroke
 * - Stale indicator when inputs change after the last render
 * - 100% lazy on-click generation for "Mi Plan de Acción" (ActionBookDocument)
 * - In-memory Blob caching keyed by locale, paperSize, isPremium, motto, quotes & goals/ai_plan
 * - Strict watermark enforcement (`!isPremium`) on both preview and download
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
  isWatermark: isWatermarkProp,
  isPremium,
  downloadLabel,
  actionBookLabel,
  actionBookFileName,
  generatingLabel,
  fileName,
  labels,
}: PdfPreviewClientProps) {
  registerPdfFonts("/fonts");

  // Always enforce watermark whenever isPremium is explicitly false
  const effectiveIsPremium =
    typeof isPremium === "boolean" ? isPremium : !isWatermarkProp;
  const effectiveWatermark = shouldShowWatermark(effectiveIsPremium);
  const isEs = copy.locale === "es";

  const [activeTab, setActiveTab] = useState<PdfVariant>("calendar");
  const cacheRef = useRef<PdfBlobCache>(new PdfBlobCache());
  const urlsRef = useRef<Record<PdfVariant, string | null>>({
    calendar: null,
    actionBook: null,
  });

  const [states, setStates] = useState<Record<PdfVariant, VariantRenderState>>({
    calendar: { url: null, key: null, loading: false, error: false },
    actionBook: { url: null, key: null, loading: false, error: false },
  });

  // Compute deterministic cache keys for both variants
  const calendarKey = useMemo(
    () =>
      buildPdfCacheKey({
        variant: "calendar",
        locale: copy.locale,
        paperSize,
        weekStart,
        paletteId,
        primaryColor,
        accentColor,
        displayName,
        isPremium: effectiveIsPremium,
        yearMotto,
        monthlyQuotes,
        goals,
        qrUrl,
      }),
    [
      copy.locale,
      paperSize,
      weekStart,
      paletteId,
      primaryColor,
      accentColor,
      displayName,
      effectiveIsPremium,
      yearMotto,
      monthlyQuotes,
      goals,
      qrUrl,
    ]
  );

  const actionBookKey = useMemo(
    () =>
      buildPdfCacheKey({
        variant: "actionBook",
        locale: copy.locale,
        paperSize,
        weekStart,
        paletteId,
        primaryColor,
        accentColor,
        displayName,
        isPremium: effectiveIsPremium,
        yearMotto,
        monthlyQuotes,
        goals,
        qrUrl,
      }),
    [
      copy.locale,
      paperSize,
      weekStart,
      paletteId,
      primaryColor,
      accentColor,
      displayName,
      effectiveIsPremium,
      yearMotto,
      monthlyQuotes,
      goals,
      qrUrl,
    ]
  );

  // Latest inputs ref so explicit render always reads the newest snapshot
  const latestPropsRef = useRef({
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
    effectiveWatermark,
    calendarKey,
    actionBookKey,
  });

  useEffect(() => {
    latestPropsRef.current = {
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
      effectiveWatermark,
      calendarKey,
      actionBookKey,
    };
  });

  // Clean up object URLs on unmount
  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      if (urls.calendar) URL.revokeObjectURL(urls.calendar);
      if (urls.actionBook) URL.revokeObjectURL(urls.actionBook);
    };
  }, []);

  const renderVariant = useCallback(async (variant: PdfVariant) => {
    const p = latestPropsRef.current;
    const targetKey = variant === "calendar" ? p.calendarKey : p.actionBookKey;

    setStates((prev) => ({
      ...prev,
      [variant]: { ...prev[variant], loading: true, error: false },
    }));

    try {
      let blob = cacheRef.current.get(targetKey);
      if (!blob) {
        // Invalidate previous entries of this variant before storing fresh Blob
        cacheRef.current.invalidateVariant(variant);

        const element =
          variant === "actionBook" ? (
            <ActionBookDocument
              displayName={p.displayName}
              paperSize={p.paperSize}
              paletteId={p.paletteId}
              primaryColor={p.primaryColor}
              accentColor={p.accentColor}
              yearMotto={p.yearMotto}
              goals={p.goals}
              copy={p.copy}
              isWatermark={p.effectiveWatermark}
            />
          ) : (
            <CalendarPdfDocument
              displayName={p.displayName}
              paperSize={p.paperSize}
              weekStart={p.weekStart}
              paletteId={p.paletteId}
              primaryColor={p.primaryColor}
              accentColor={p.accentColor}
              yearMotto={p.yearMotto}
              monthlyQuotes={p.monthlyQuotes}
              goals={p.goals}
              qrUrl={p.qrUrl}
              copy={p.copy}
              isWatermark={p.effectiveWatermark}
            />
          );

        blob = await pdf(element).toBlob();
        cacheRef.current.set(targetKey, blob);
      }

      const nextUrl = URL.createObjectURL(blob);
      const prevUrl = urlsRef.current[variant];
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }
      urlsRef.current[variant] = nextUrl;

      setStates((prev) => ({
        ...prev,
        [variant]: {
          url: nextUrl,
          key: targetKey,
          loading: false,
          error: false,
        },
      }));
    } catch {
      setStates((prev) => ({
        ...prev,
        [variant]: { ...prev[variant], loading: false, error: true },
      }));
    }
  }, []);

  // Auto-render Calendar ONCE on initial mount (never auto-render ActionBook).
  const initialCalendarRenderedRef = useRef(false);
  useEffect(() => {
    if (!initialCalendarRenderedRef.current) {
      initialCalendarRenderedRef.current = true;
      void renderVariant("calendar");
    }
  }, [renderVariant]);

  // If payment unlocks (isPremium flips false -> true), refresh currently rendered variants immediately
  const prevPremiumRef = useRef(effectiveIsPremium);
  useEffect(() => {
    if (prevPremiumRef.current !== effectiveIsPremium) {
      prevPremiumRef.current = effectiveIsPremium;
      cacheRef.current.clear();
      if (urlsRef.current.calendar) {
        void renderVariant("calendar");
      }
      if (urlsRef.current.actionBook) {
        void renderVariant("actionBook");
      }
    }
  }, [effectiveIsPremium, renderVariant]);

  const handleTabClick = (tab: PdfVariant) => {
    setActiveTab(tab);
    // 100% lazy on-click: only generate ActionBook when the user clicks its tab
    if (tab === "actionBook" && !states.actionBook.url && !states.actionBook.loading) {
      void renderVariant("actionBook");
    }
  };

  const handleDownload = async (variant: PdfVariant, targetFileName: string) => {
    const targetKey = variant === "calendar" ? calendarKey : actionBookKey;
    // Always download an up-to-date Blob matching current watermark/inputs
    if (!cacheRef.current.has(targetKey)) {
      await renderVariant(variant);
    }
    const blob = cacheRef.current.get(targetKey);
    if (!blob) return;

    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = targetFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
  };

  const activeState = states[activeTab];
  const activeCurrentKey = activeTab === "calendar" ? calendarKey : actionBookKey;
  const activeStale = isPreviewStale(activeCurrentKey, activeState.key);
  const calendarStale = isPreviewStale(calendarKey, states.calendar.key);
  const actionBookStale = isPreviewStale(actionBookKey, states.actionBook.key);

  const tabCalendarLabel =
    labels?.tabCalendar ?? (isEs ? "Calendario (A3 + 12 meses)" : "Calendário (A3 + 12 meses)");
  const tabActionBookLabel =
    labels?.tabActionBook ??
    actionBookLabel ??
    (isEs ? "Mi Plan de Acción (Mini Libro)" : "Meu Plano de Ação (Mini Livro)");
  const staleBannerText =
    labels?.staleBanner ??
    (isEs
      ? "Tienes cambios pendientes. Pulsa «Actualizar vista previa» para regenerar el PDF."
      : "Há alterações pendentes. Clique em «Atualizar prévia» para gerar o PDF novamente.");
  const refreshBtnText =
    labels?.refreshBtn ?? (isEs ? "Actualizar vista previa" : "Atualizar prévia");
  const refreshingText =
    labels?.refreshing ?? (isEs ? "Renderizando PDF…" : "Renderizando PDF…");
  const watermarkBadgeText =
    labels?.watermarkBadge ??
    (isEs ? "Vista previa con marca de agua" : "Prévia com marca d'água");
  const cleanBadgeText =
    labels?.cleanBadge ??
    (isEs ? "Descarga limpia desbloqueada" : "Download limpo desbloqueado");
  const errorText =
    labels?.errorText ??
    (isEs
      ? "No se pudo generar la vista previa PDF. Intenta actualizar nuevamente."
      : "Não foi possível gerar a prévia do PDF. Tente atualizar novamente.");

  return (
    <div className="flex flex-col gap-4">
      {/* Top toolbar: Tabs + Watermark badge + Download buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleTabClick("calendar")}
            className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === "calendar"
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            <span>{tabCalendarLabel}</span>
            {calendarStale && (
              <span
                className="h-2 w-2 rounded-full bg-amber-400"
                aria-label="Cambios pendientes"
              />
            )}
          </button>

          {actionBookFileName && (
            <button
              type="button"
              onClick={() => handleTabClick("actionBook")}
              className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                activeTab === "actionBook"
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              <span>{tabActionBookLabel}</span>
              {actionBookStale && (
                <span
                  className="h-2 w-2 rounded-full bg-amber-400"
                  aria-label="Cambios pendientes"
                />
              )}
            </button>
          )}

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              effectiveWatermark
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-100 text-emerald-900"
            }`}
          >
            {effectiveWatermark ? watermarkBadgeText : cleanBadgeText}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void renderVariant(activeTab)}
            disabled={activeState.loading}
            className="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-50 sm:text-sm"
          >
            {activeState.loading ? refreshingText : refreshBtnText}
          </button>

          <button
            type="button"
            onClick={() => void handleDownload("calendar", fileName)}
            disabled={states.calendar.loading}
            className="inline-flex items-center justify-center rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-50 sm:text-sm"
          >
            {states.calendar.loading ? generatingLabel : downloadLabel}
          </button>

          {actionBookLabel && actionBookFileName && (
            <button
              type="button"
              onClick={() => void handleDownload("actionBook", actionBookFileName)}
              disabled={states.actionBook.loading}
              className="inline-flex items-center justify-center rounded-md border border-emerald-800 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50 disabled:opacity-50 sm:text-sm"
            >
              {states.actionBook.loading ? generatingLabel : actionBookLabel}
            </button>
          )}
        </div>
      </div>

      {/* Stale warning banner (no automatic re-render on keystrokes/quotes) */}
      {activeStale && !activeState.loading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950 sm:text-sm">
          <span>{staleBannerText}</span>
          <button
            type="button"
            onClick={() => void renderVariant(activeTab)}
            className="rounded-md bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800"
          >
            {refreshBtnText}
          </button>
        </div>
      )}

      {/* Embedded preview frame */}
      <div className="relative h-[78vh] w-full overflow-hidden rounded-lg border border-neutral-300 bg-neutral-100 shadow-sm">
        {activeState.loading ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-white text-sm text-neutral-600">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-800" />
            <span>{refreshingText}</span>
          </div>
        ) : activeState.error ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-white px-4 text-center text-sm text-red-700">
            <span>{errorText}</span>
            <button
              type="button"
              onClick={() => void renderVariant(activeTab)}
              className="rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white"
            >
              {refreshBtnText}
            </button>
          </div>
        ) : activeState.url ? (
          <iframe
            key={activeState.url}
            src={activeState.url}
            title={activeTab === "calendar" ? tabCalendarLabel : tabActionBookLabel}
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-white px-6 text-center">
            <h3 className="text-base font-bold text-neutral-900">
              {labels?.actionBookIdleTitle ?? tabActionBookLabel}
            </h3>
            <p className="max-w-md text-sm text-neutral-600">
              {labels?.actionBookIdleDesc ??
                (isEs
                  ? "Haz clic en el botón para generar la vista previa del Mini Libro."
                  : "Clique no botão para gerar a prévia do Mini Livro.")}
            </p>
            <button
              type="button"
              onClick={() => void renderVariant(activeTab)}
              className="rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              {labels?.actionBookGenerateBtn ?? refreshBtnText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
