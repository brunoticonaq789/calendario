"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { PublicCalendarDTO } from "@/controllers/calendar.controller";
import { getPalette } from "@/core/palettes";
import { Link } from "@/i18n/navigation";
import { CALENDAR_STORAGE_KEY } from "@/store/useCalendarStore";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const PdfDownloadButton = dynamic(
  () => import("@/views/pdf/PdfDownloadButton"),
  { ssr: false }
);

export interface SharedCalendarViewProps {
  calendar: PublicCalendarDTO | null;
  messages: RawLocaleMessages;
  locale: "es" | "pt-BR";
  appOrigin: string;
}

export function SharedCalendarView({
  calendar,
  messages,
  locale,
  appOrigin,
}: SharedCalendarViewProps) {
  const t = useTranslations("shared");
  const tCommon = useTranslations("common");
  const tAreas = useTranslations("areas");
  const tKinds = useTranslations("kinds");
  const [canEditOwn, setCanEditOwn] = useState(false);

  useEffect(() => {
    if (!calendar) return;
    try {
      const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        state?: { calendarId?: string | null; draftToken?: string | null };
      };
      if (
        parsed.state?.calendarId === calendar.id &&
        typeof parsed.state.draftToken === "string" &&
        parsed.state.draftToken.length >= 16
      ) {
        setCanEditOwn(true);
      }
    } catch {
      setCanEditOwn(false);
    }
  }, [calendar]);

  const copy = useMemo(() => buildPdfCopy(locale, messages), [locale, messages]);

  if (!calendar) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">
          {t("notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">{t("notFoundDesc")}</p>
        <Link
          href="/crear"
          className="mt-6 rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          {t("createOwn")}
        </Link>
      </main>
    );
  }

  const palette = getPalette(calendar.theme_config.paletteId);
  const qrUrl = `${appOrigin.replace(/\/+$/, "")}/${calendar.locale}/c/${calendar.id}`;
  const fileName = `calendario-metas-2027-${calendar.locale}-${calendar.paper_size}${
    calendar.is_premium ? "" : "-preview"
  }.pdf`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div
          className="px-6 py-7 text-white"
          style={{ backgroundColor: palette.headerBg }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-widest opacity-85">
              {t("kicker")}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {calendar.is_premium ? t("premiumBadge") : t("previewBadge")}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            {calendar.display_name}
          </h1>
          <p className="mt-2 text-xs opacity-90 sm:text-sm">
            {t("formatLabel")}:{" "}
            {calendar.paper_size === "letter"
              ? tCommon("paperLetter")
              : tCommon("paperA4")}{" "}
            · {t("weekLabel")}:{" "}
            {calendar.week_start === "monday"
              ? tCommon("weekStartMonday")
              : tCommon("weekStartSunday")}
          </p>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-3">
            <PdfDownloadButton
              variant="calendar"
              displayName={calendar.display_name}
              paperSize={calendar.paper_size}
              weekStart={calendar.week_start}
              paletteId={calendar.theme_config.paletteId}
              primaryColor={calendar.theme_config.primary_color}
              accentColor={calendar.theme_config.accent_color}
              yearMotto={calendar.theme_config.year_motto}
              monthlyQuotes={calendar.theme_config.monthly_quotes}
              goals={calendar.goals}
              qrUrl={qrUrl}
              copy={copy}
              isWatermark={!calendar.is_premium}
              label={t("reprint")}
              loadingLabel={tCommon("generating")}
              fileName={fileName}
            />

            <PdfDownloadButton
              variant="actionBook"
              displayName={calendar.display_name}
              paperSize={calendar.paper_size}
              weekStart={calendar.week_start}
              paletteId={calendar.theme_config.paletteId}
              primaryColor={calendar.theme_config.primary_color}
              accentColor={calendar.theme_config.accent_color}
              yearMotto={calendar.theme_config.year_motto}
              goals={calendar.goals}
              qrUrl={qrUrl}
              copy={copy}
              isWatermark={!calendar.is_premium}
              label={
                locale === "es"
                  ? "Mi Plan de Acción (PDF)"
                  : "Meu Plano de Ação (PDF)"
              }
              loadingLabel={tCommon("generating")}
              fileName={`mi-plan-accion-2027-${calendar.locale}-${calendar.paper_size}${
                calendar.is_premium ? "" : "-preview"
              }.pdf`}
              className="inline-flex items-center justify-center rounded-md border border-emerald-800 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
            />

            {canEditOwn ? (
              <Link
                href="/crear"
                className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                {t("editMine")}
              </Link>
            ) : (
              <Link
                href="/crear"
                className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                {t("createOwn")}
              </Link>
            )}
          </div>

          <section className="mt-8">
            <h2 className="text-base font-bold text-neutral-900">
              {t("goalsHeading")} ({calendar.goals.length})
            </h2>
            {calendar.goals.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-500">{t("noGoals")}</p>
            ) : (
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {calendar.goals.map((goal) => {
                  const visual = palette.areas[goal.area];
                  return (
                    <li
                      key={goal.id}
                      className="rounded-lg border border-neutral-200 p-3.5"
                      style={{ borderLeftWidth: 4, borderLeftColor: visual.color }}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                        <span className="font-semibold" style={{ color: visual.color }}>
                          {tAreas(goal.area)}
                        </span>
                        <span>{tKinds(goal.kind)}</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-neutral-900">
                        {goal.title}
                      </p>
                      {(goal.start_date || goal.end_date) && (
                        <p className="mt-1 text-xs text-neutral-500">
                          {goal.start_date ?? "2027-01-01"}
                          {goal.end_date && goal.end_date !== goal.start_date
                            ? ` → ${goal.end_date}`
                            : ""}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
