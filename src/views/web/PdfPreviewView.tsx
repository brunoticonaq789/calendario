"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getDefaultPaperSize, getDefaultWeekStart } from "@/core/paper-specs";
import { PRINT_PALETTES } from "@/core/palettes";
import { buildSampleGoals } from "@/core/templates";
import { Link } from "@/i18n/navigation";
import {
  PALETTE_IDS,
  type Locale,
  type PaletteId,
  type PaperSize,
  type WeekStart,
} from "@/models/schemas/common.schema";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const PdfPreviewClient = dynamic(
  () => import("@/views/pdf/PdfPreviewClient"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[78vh] w-full items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white text-sm text-neutral-500">
        Cargando visor PDF vectorial…
      </div>
    ),
  }
);

export interface PdfPreviewViewProps {
  messages: RawLocaleMessages;
}

export function PdfPreviewView({ messages }: PdfPreviewViewProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const isPt = locale === "pt-BR";

  const [displayName, setDisplayName] = useState(
    locale === "es" ? "Sofía Méndez — Edición Ñ" : "João Conceição — Edição 2027"
  );
  const [paperSize, setPaperSize] = useState<PaperSize>(() =>
    getDefaultPaperSize(locale)
  );
  const [weekStart, setWeekStart] = useState<WeekStart>(() =>
    getDefaultWeekStart(locale)
  );
  const [paletteId, setPaletteId] = useState<PaletteId>("esmeralda_editorial");
  const [isWatermark, setIsWatermark] = useState(false);

  const copy = useMemo(() => buildPdfCopy(locale, messages), [locale, messages]);
  const goals = useMemo(() => buildSampleGoals(locale), [locale]);
  const suffix = isWatermark ? "-preview" : "";
  const fileName = `calendario-metas-2027-${locale}-${paperSize}${suffix}.pdf`;
  const actionBookFileName = `mi-plan-accion-2027-${locale}-${paperSize}${suffix}.pdf`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            {t("phaseBadge")}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
            {t("previewTitle")}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {t("previewSubtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/pdf-preview"
            locale="es"
            className={`rounded-md border px-3 py-1.5 text-sm font-medium ${locale === "es"
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
          >
            ES
          </Link>
          <Link
            href="/pdf-preview"
            locale="pt-BR"
            className={`rounded-md border px-3 py-1.5 text-sm font-medium ${locale === "pt-BR"
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
          >
            PT-BR
          </Link>
          <Link
            href="/"
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            {t("back")}
          </Link>
        </div>
      </div>

      {/* Controls */}
      <section className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
          {t("displayNameLabel")}
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm font-normal text-neutral-900"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
          {t("paperLabel")}
          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value as PaperSize)}
            className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-normal text-neutral-900"
          >
            <option value="letter">{t("paperLetter")}</option>
            <option value="a4">{t("paperA4")}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
          {t("weekStartLabel")}
          <select
            value={weekStart}
            onChange={(e) => setWeekStart(e.target.value as WeekStart)}
            className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-normal text-neutral-900"
          >
            <option value="monday">{t("weekStartMonday")}</option>
            <option value="sunday">{t("weekStartSunday")}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
          {t("paletteLabel")}
          <select
            value={paletteId}
            onChange={(e) => setPaletteId(e.target.value as PaletteId)}
            className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-normal text-neutral-900"
          >
            {PALETTE_IDS.map((id) => (
              <option key={id} value={id}>
                {PRINT_PALETTES[id].name[locale]}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
          {t("watermarkLabel")}
          <button
            type="button"
            onClick={() => setIsWatermark((prev) => !prev)}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${isWatermark
                ? "border-amber-600 bg-amber-50 text-amber-900"
                : "border-emerald-800 bg-emerald-50 text-emerald-900"
              }`}
          >
            {isWatermark ? t("on") : t("off")}
          </button>
        </div>
      </section>

      <PdfPreviewClient
        displayName={displayName}
        paperSize={paperSize}
        weekStart={weekStart}
        paletteId={paletteId}
        goals={goals}
        qrUrl={`https://calendariometas2027.app/${locale}/pdf-preview`}
        copy={copy}
        isWatermark={isWatermark}
        isPremium={!isWatermark}
        downloadLabel={t("downloadPdf")}
        actionBookLabel={
          isPt ? "Baixar Livro de Metas 2027" : "Descargar Libro de Metas 2027"
        }
        actionBookFileName={actionBookFileName}
        generatingLabel={t("generating")}
        fileName={fileName}
      />
    </main>
  );
}