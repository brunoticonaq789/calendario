"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
    getDefaultMonthlyQuote,
    getMonthKey,
} from "@/core/quotes";
import type { Locale } from "@/models/schemas/common.schema";
import { useCalendarStore } from "@/store/useCalendarStore";
import type { PdfCopy } from "@/views/pdf/pdf-copy";

const PdfPreviewClient = dynamic(
    () => import("@/views/pdf/PdfPreviewClient"),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-[70vh] w-full items-center justify-center rounded-2xl border border-dashed border-cyan-300/25 bg-[#0a1533] text-sm text-slate-300">
                Preparando vista previa PDF vectorial…
            </div>
        ),
    }
);

export interface StepPreviewGateProps {
    locale: Locale;
    copy: PdfCopy;
    qrUrl: string;
    clampedPrimary: string;
    clampedAccent: string;
    goalsWithAiPlan: number;
    saveState: "idle" | "saving" | "saved" | "error";
    saveMessage: string | null;
    checkoutMessage: string | null;
    openingCheckout: boolean;
    aiPlanLoading: boolean;
    aiPlanNotice: { kind: "ok" | "fallback"; text: string } | null;
    onRotateMonthQuote: (month: number) => void;
    onAiActionPlan: () => void;
    onPersist: () => void;
    onUnlockCheckout: () => void;
    onVerifyPayment: () => void;
    onPrev: () => void;
}

export function StepPreviewGate({
    locale,
    copy,
    qrUrl,
    clampedPrimary,
    clampedAccent,
    goalsWithAiPlan,
    saveState,
    saveMessage,
    checkoutMessage,
    openingCheckout,
    aiPlanLoading,
    aiPlanNotice,
    onRotateMonthQuote,
    onAiActionPlan,
    onPersist,
    onUnlockCheckout,
    onVerifyPayment,
    onPrev,
}: StepPreviewGateProps) {
    const t = useTranslations("wizard");
    const tCommon = useTranslations("common");
    const tMonths = useTranslations("months");
    const store = useCalendarStore();
    const isPt = locale === "pt-BR";
    const [quotesOpen, setQuotesOpen] = useState(false);

    return (
        <div className="space-y-6 text-slate-100">
            {/* Banner Libro Extra */}
            <section className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-violet-300/25 bg-[#0a1533]/90 p-5 shadow-xl md:grid-cols-12">
                <div className="overflow-hidden rounded-xl border border-white/15 md:col-span-4">
                    <img
                        src="/images/book-goals-2027.jpg"
                        alt={
                            isPt
                                ? "Livro de metas personalizado 2027"
                                : "Libro de metas personalizado 2027"
                        }
                        className="aspect-[4/3] w-full object-cover"
                    />
                </div>
                <div className="space-y-2 md:col-span-8">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-400/20 px-2.5 py-0.5 text-[11px] font-bold text-violet-200">
                            {isPt ? "Extra incluído" : "Extra incluido"}
                        </span>
                        <span className="text-xs text-slate-300">
                            {goalsWithAiPlan}/{store.goals.length}{" "}
                            {isPt ? "com plano IA" : "con plan IA"}
                        </span>
                    </div>
                    <h2 className="text-lg font-bold text-white sm:text-xl">
                        {isPt
                            ? "Prévia Web · Calendário 2027 + Livro de Metas"
                            : "Vista Previa Web · Calendario 2027 + Libro de Metas"}
                    </h2>
                    <p className="text-xs text-slate-300 sm:text-sm">
                        {store.isPremium
                            ? isPt
                                ? "Pagamento confirmado! O botão de download sem marca d'água está liberado abaixo."
                                : "¡Pago confirmado! Los botones de descarga sin marca de agua están habilitados abajo."
                            : isPt
                                ? "O botão de download aparece somente após confirmação do pagamento. Revise a prévia e conclua quando estiver pronto."
                                : "El botón de descarga aparece únicamente cuando el pago está confirmado. Revisa la vista previa web y desbloquea cuando estés listo."}
                    </p>
                </div>
            </section>

            {/* Acciones + Gate de Pago + Botón "Sí, ya pagué" */}
            <section className="grid grid-cols-1 gap-5 rounded-2xl border border-white/12 bg-[#0a1533]/90 p-5 lg:grid-cols-12">
                <div className="space-y-2.5 lg:col-span-5">
                    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                        {t("emailLabel")}
                        <input
                            type="email"
                            value={store.email}
                            onChange={(e) => store.setEmail(e.target.value)}
                            placeholder={t("emailPlaceholder")}
                            className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                        />
                    </label>
                    {saveMessage && (
                        <p
                            className={`text-xs font-medium ${saveState === "error" ? "text-rose-300" : "text-emerald-300"
                                }`}
                        >
                            {saveMessage}
                        </p>
                    )}
                    {checkoutMessage && (
                        <p className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">
                            {checkoutMessage}
                        </p>
                    )}
                    {store.paymentCheckStatus === "pending" && (
                        <p className="text-xs text-amber-200">
                            {isPt
                                ? "Ainda não recebemos a confirmação. Se pagou há instantes, aguarde alguns segundos e verifique novamente."
                                : "Aún no recibimos la confirmación. Si pagaste hace un momento, espera unos segundos y vuelve a verificar."}
                        </p>
                    )}
                    {store.paymentCheckStatus === "error" && (
                        <p className="text-xs text-rose-300">
                            {isPt
                                ? "Não foi possível consultar o servidor agora."
                                : "No fue posible consultar el servidor en este momento."}
                        </p>
                    )}
                </div>

                <div className="flex flex-col justify-center gap-3 lg:col-span-7 lg:items-end">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onAiActionPlan}
                            disabled={aiPlanLoading || store.goals.length === 0}
                            className="rounded-xl border border-violet-300/40 bg-violet-400/15 px-3.5 py-2.5 text-xs font-semibold text-violet-100 hover:bg-violet-400/25 disabled:opacity-50"
                        >
                            {aiPlanLoading ? t("aiActionPlanLoading") : t("aiActionPlanBtn")}
                        </button>

                        <button
                            type="button"
                            onClick={onPersist}
                            disabled={saveState === "saving"}
                            className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-60"
                        >
                            {saveState === "saving" ? t("saving") : t("saveDraft")}
                        </button>

                        {!store.isPremium && (
                            <>
                                <button
                                    type="button"
                                    onClick={onUnlockCheckout}
                                    disabled={openingCheckout}
                                    className="rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-2.5 text-sm font-extrabold text-[#041024] hover:brightness-105 disabled:opacity-60"
                                >
                                    {openingCheckout ? t("openingCheckout") : t("unlockCta")}
                                </button>

                                <button
                                    type="button"
                                    onClick={onVerifyPayment}
                                    disabled={store.paymentCheckStatus === "checking"}
                                    className="rounded-xl border-2 border-emerald-300/70 bg-emerald-400/15 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-400/25 disabled:opacity-60"
                                >
                                    {store.paymentCheckStatus === "checking"
                                        ? isPt
                                            ? "Verificando…"
                                            : "Verificando…"
                                        : isPt
                                            ? "Sim, já paguei — verificar acesso"
                                            : "Sí, ya pagué — verificar mi acceso"}
                                </button>
                            </>
                        )}
                    </div>

                    {aiPlanNotice && (
                        <p
                            className={`text-xs ${aiPlanNotice.kind === "ok"
                                    ? "text-emerald-300"
                                    : "text-amber-200"
                                }`}
                        >
                            {aiPlanNotice.text}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={onPrev}
                        className="text-xs font-semibold text-slate-300 underline hover:text-white"
                    >
                        ← {t("prev")}
                    </button>
                </div>
            </section>

            {/* Acordeón de frases mensuales */}
            <section className="overflow-hidden rounded-2xl border border-white/12 bg-[#0a1533]/85">
                <button
                    type="button"
                    onClick={() => setQuotesOpen((v) => !v)}
                    className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-bold text-white hover:bg-white/5"
                >
                    <span>{t("monthlyQuotesTitle")}</span>
                    <span className="text-xs text-slate-300">
                        {quotesOpen ? "−" : "+"}
                    </span>
                </button>
                {quotesOpen && (
                    <div className="border-t border-white/10 p-5">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => {
                                const key = getMonthKey(m);
                                const val =
                                    store.monthlyQuotes[key] ?? getDefaultMonthlyQuote(locale, m);
                                return (
                                    <div key={key} className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-slate-200">
                                                {tMonths(String(m))}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onRotateMonthQuote(m)}
                                                className="text-[11px] font-semibold text-cyan-300 hover:underline"
                                            >
                                                {t("changePhrase")}
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            maxLength={90}
                                            value={val}
                                            onChange={(e) => store.setMonthlyQuote(key, e.target.value)}
                                            className="rounded-md border border-white/20 bg-[#050b1d] px-2.5 py-1.5 text-xs text-white"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </section>

            {/* Preview web (PdfPreviewClient solo muestra descarga cuando isPremium === true) */}
            <div className="rounded-2xl border border-white/15 bg-white/95 p-3 text-neutral-900 shadow-2xl">
                <PdfPreviewClient
                    displayName={store.display_name.trim() || copy.brand}
                    paperSize={store.paper_size}
                    weekStart={store.week_start}
                    paletteId={store.palette}
                    primaryColor={clampedPrimary}
                    accentColor={clampedAccent}
                    yearMotto={store.yearMotto.trim() || undefined}
                    monthlyQuotes={store.monthlyQuotes}
                    goals={store.goals}
                    qrUrl={qrUrl}
                    copy={copy}
                    isWatermark={!store.isPremium}
                    isPremium={store.isPremium}
                    downloadLabel={t("downloadCalendarBtn")}
                    actionBookLabel={t("downloadActionBookBtn")}
                    actionBookFileName={`mi-plan-accion-2027-${locale}-${store.paper_size}${store.isPremium ? "" : "-preview"
                        }.pdf`}
                    generatingLabel={tCommon("generating")}
                    fileName={`calendario-metas-2027-${locale}-${store.paper_size}${store.isPremium ? "" : "-preview"
                        }.pdf`}
                    labels={{
                        tabCalendar: t("previewTabCalendar"),
                        tabActionBook: t("previewTabActionBook"),
                        staleBanner: t("previewStaleBanner"),
                        refreshBtn: t("previewRefreshBtn"),
                        refreshing: t("previewRefreshing"),
                        actionBookIdleTitle: t("previewActionBookIdleTitle"),
                        actionBookIdleDesc: t("previewActionBookIdleDesc"),
                        actionBookGenerateBtn: t("previewActionBookGenerateBtn"),
                        watermarkBadge: t("previewWatermarkBadge"),
                        cleanBadge: t("previewCleanBadge"),
                        errorText: t("previewError"),
                    }}
                />
            </div>
        </div>
    );
}