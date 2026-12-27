"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { PublicCalendarDTO } from "@/controllers/calendar.controller";
import { Link } from "@/i18n/navigation";
import {
  PAYMENT_BROADCAST_CHANNEL,
  useCalendarStore,
} from "@/store/useCalendarStore";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const PdfDownloadButton = dynamic(
  () => import("@/views/pdf/PdfDownloadButton"),
  { ssr: false }
);

const POLL_INTERVAL_MS = 2500;
const MAX_ATTEMPTS = 24; // 24 * 2.5s = 60 seconds

type PollPhase = "checking" | "approved" | "pending" | "missing";

export interface ThankYouViewProps {
  messages: RawLocaleMessages;
  locale: "es" | "pt-BR";
  appOrigin: string;
}

export function ThankYouView({
  messages,
  locale,
  appOrigin,
}: ThankYouViewProps) {
  const t = useTranslations("thankYou");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();

  const store = useCalendarStore();
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<PollPhase>("checking");
  const [attempt, setAttempt] = useState(0);
  const [remoteCalendar, setRemoteCalendar] = useState<PublicCalendarDTO | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    void Promise.resolve(useCalendarStore.persist.rehydrate()).finally(() => {
      setHydrated(true);
    });
  }, []);

  const targetId = hydrated
    ? searchParams.get("id") || store.calendarId
    : null;
  const targetToken = hydrated
    ? searchParams.get("draft_token") || store.draftToken
    : null;

  const broadcastUnlock = useCallback((calendarId: string) => {
    useCalendarStore.getState().setIsPremium(true);
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel(PAYMENT_BROADCAST_CHANNEL);
      channel.postMessage({
        type: "PAYMENT_APPROVED",
        calendarId,
        isPremium: true,
      });
      channel.close();
    }
  }, []);

  const fetchPublicForDownload = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/calendars/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as PublicCalendarDTO;
        setRemoteCalendar(data);
      }
    } catch {
      // Fallback to local store snapshot
    }
  }, []);

  const runPolling = useCallback(
    async (id: string, token: string, currentAttempt: number) => {
      setAttempt(currentAttempt);

      try {
        const res = await fetch(
          `/api/calendars/${encodeURIComponent(id)}/status`,
          {
            headers: { "x-draft-token": token },
            cache: "no-store",
          }
        );

        if (res.ok) {
          const data = (await res.json()) as {
            is_premium: boolean;
            status: "approved" | "pending";
          };

          if (data.is_premium) {
            broadcastUnlock(id);
            await fetchPublicForDownload(id);
            setPhase("approved");
            return;
          }
        }
      } catch {
        // Retry until max attempts
      }

      if (currentAttempt >= MAX_ATTEMPTS) {
        setPhase("pending");
        return;
      }

      timerRef.current = window.setTimeout(() => {
        void runPolling(id, token, currentAttempt + 1);
      }, POLL_INTERVAL_MS);
    },
    [broadcastUnlock, fetchPublicForDownload]
  );

  useEffect(() => {
    if (!hydrated) return;

    if (!targetId || !targetToken) {
      setPhase("missing");
      return;
    }

    if (store.isPremium && store.calendarId === targetId) {
      setPhase("approved");
      void fetchPublicForDownload(targetId);
      return;
    }

    setPhase("checking");
    void runPolling(targetId, targetToken, 1);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [hydrated, targetId, targetToken, store.isPremium, store.calendarId, runPolling, fetchPublicForDownload]);

  const handleManualRetry = () => {
    if (!targetId || !targetToken) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setPhase("checking");
    void runPolling(targetId, targetToken, 1);
  };

  const copy = useMemo(() => buildPdfCopy(locale, messages), [locale, messages]);

  const downloadDisplayName =
    remoteCalendar?.display_name || store.display_name || copy.brand;
  const downloadPaper = remoteCalendar?.paper_size || store.paper_size;
  const downloadWeekStart = remoteCalendar?.week_start || store.week_start;
  const downloadPalette =
    remoteCalendar?.theme_config.paletteId || store.palette;
  const downloadPrimary =
    remoteCalendar?.theme_config.primary_color || store.primaryColor;
  const downloadAccent =
    remoteCalendar?.theme_config.accent_color || store.accentColor;
  const downloadMotto =
    remoteCalendar?.theme_config.year_motto || store.yearMotto || undefined;
  const downloadMonthlyQuotes =
    remoteCalendar?.theme_config.monthly_quotes || store.monthlyQuotes;
  const downloadGoals = remoteCalendar?.goals || store.goals;
  const qrUrl = targetId
    ? `${appOrigin.replace(/\/+$/, "")}/${locale}/c/${targetId}`
    : `${appOrigin.replace(/\/+$/, "")}/${locale}/crear`;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4 py-12">
      <div className="w-full rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
          {t("kicker")}
        </span>

        {phase === "checking" && (
          <>
            <div className="mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-800" />
            <h1 className="mt-5 text-2xl font-bold text-neutral-900">
              {t("checkingTitle")}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">{t("checkingDesc")}</p>
            <p className="mt-3 text-xs font-medium text-neutral-400">
              {t("attemptCount", { attempt, max: MAX_ATTEMPTS })}
            </p>
          </>
        )}

        {phase === "approved" && (
          <>
            <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-800 text-lg font-bold text-white">
              ✓
            </div>
            <h1 className="mt-5 text-2xl font-bold text-emerald-950">
              {t("approvedTitle")}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">{t("approvedDesc")}</p>

            <div className="mt-7 flex flex-col flex-wrap items-center justify-center gap-3 sm:flex-row">
              <PdfDownloadButton
                variant="calendar"
                displayName={downloadDisplayName}
                paperSize={downloadPaper}
                weekStart={downloadWeekStart}
                paletteId={downloadPalette}
                primaryColor={downloadPrimary}
                accentColor={downloadAccent}
                yearMotto={downloadMotto}
                monthlyQuotes={downloadMonthlyQuotes}
                goals={downloadGoals}
                qrUrl={qrUrl}
                copy={copy}
                isWatermark={false}
                label={
                  locale === "es"
                    ? "Calendario (A3 + 12 meses)"
                    : "Calendário (A3 + 12 meses)"
                }
                loadingLabel={tCommon("generating")}
                fileName={`calendario-metas-2027-${locale}-${downloadPaper}.pdf`}
              />

              <PdfDownloadButton
                variant="actionBook"
                displayName={downloadDisplayName}
                paperSize={downloadPaper}
                weekStart={downloadWeekStart}
                paletteId={downloadPalette}
                primaryColor={downloadPrimary}
                accentColor={downloadAccent}
                yearMotto={downloadMotto}
                goals={downloadGoals}
                qrUrl={qrUrl}
                copy={copy}
                isWatermark={false}
                label={
                  locale === "es"
                    ? "Mi Plan de Acción (PDF)"
                    : "Meu Plano de Ação (PDF)"
                }
                loadingLabel={tCommon("generating")}
                fileName={`mi-plan-accion-2027-${locale}-${downloadPaper}.pdf`}
                className="inline-flex items-center justify-center rounded-md border border-emerald-800 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
              />

              {targetId && (
                <Link
                  href={`/c/${targetId}`}
                  className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
                >
                  {t("openShared")}
                </Link>
              )}
            </div>
          </>
        )}

        {phase === "pending" && (
          <>
            <h1 className="mt-5 text-2xl font-bold text-amber-900">
              {t("pendingTitle")}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">{t("pendingDesc")}</p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleManualRetry}
                className="rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
              >
                {t("retryPolling")}
              </button>
              <Link
                href="/crear"
                className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
              >
                {t("backToEditor")}
              </Link>
            </div>
          </>
        )}

        {phase === "missing" && (
          <>
            <h1 className="mt-5 text-2xl font-bold text-neutral-900">
              {t("missingTokenTitle")}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              {t("missingTokenDesc")}
            </p>
            <Link
              href="/crear"
              className="mt-6 inline-block rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              {t("backToEditor")}
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
