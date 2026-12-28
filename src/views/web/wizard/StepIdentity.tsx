"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { getReadableTextColor } from "@/core/color-utils";
import {
    filterMottos,
    MOTTO_VERBS,
    type MottoVerbKey,
} from "@/core/motto-bank";
import { STRUCTURAL_THEME_PRESETS } from "@/core/palettes";
import type {
    Locale,
    PaperSize,
    WeekStart,
} from "@/models/schemas/common.schema";
import { useCalendarStore } from "@/store/useCalendarStore";

export interface StepIdentityProps {
    locale: Locale;
    clampedPrimary: string;
    clampedAccent: string;
    primaryContrast: string;
    accentContrast: string;
    onRotateYearMotto: () => void;
    onNext: () => void;
}

export function StepIdentity({
    locale,
    clampedPrimary,
    clampedAccent,
    primaryContrast,
    accentContrast,
    onRotateYearMotto,
    onNext,
}: StepIdentityProps) {
    const t = useTranslations("wizard");
    const tCommon = useTranslations("common");
    const store = useCalendarStore();
    const isPt = locale === "pt-BR";

    const [selectedVerb, setSelectedVerb] = useState<MottoVerbKey | "all">("all");
    const [mottoQuery, setMottoQuery] = useState("");

    const filteredMottos = useMemo(
        () =>
            filterMottos({
                locale,
                verb: selectedVerb,
                query: mottoQuery,
            }),
        [locale, selectedVerb, mottoQuery]
    );

    const activeVerbMeta = MOTTO_VERBS.find((v) => v.key === selectedVerb);

    return (
        <section className="grid grid-cols-1 gap-6 rounded-2xl border border-white/12 bg-[#0a1533]/85 p-5 text-slate-100 shadow-xl backdrop-blur-xl sm:p-7 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
                <label className="flex flex-col gap-1.5 text-sm font-semibold text-white">
                    {tCommon("displayNameLabel")}
                    <input
                        type="text"
                        value={store.display_name}
                        onChange={(e) => store.setDisplayName(e.target.value)}
                        placeholder={t("namePlaceholder")}
                        className="rounded-lg border border-white/20 bg-[#050b1d] px-3.5 py-2.5 text-base font-normal text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
                    />
                    <span className="text-xs font-normal text-slate-300">
                        {t("nameHint")}
                    </span>
                </label>

                {/* Banco de lemas filtrable por verbos */}
                <div className="rounded-xl border border-cyan-300/20 bg-[#060e26]/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-white">
                            {t("yearMottoLabel")}
                        </label>
                        <button
                            type="button"
                            onClick={onRotateYearMotto}
                            className="rounded-lg border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:bg-white/10"
                        >
                            {t("changePhrase")}
                        </button>
                    </div>

                    <input
                        type="text"
                        maxLength={90}
                        value={store.yearMotto}
                        onChange={(e) => store.setYearMotto(e.target.value)}
                        placeholder={t("yearMottoPlaceholder")}
                        className="mt-2 w-full rounded-lg border border-white/20 bg-[#050b1d] px-3.5 py-2.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
                    />

                    <div className="mt-3 flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            onClick={() => setSelectedVerb("all")}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${selectedVerb === "all"
                                    ? "border-cyan-300 bg-cyan-400/20 text-cyan-100"
                                    : "border-white/15 bg-white/5 text-slate-300 hover:border-white/30"
                                }`}
                        >
                            {isPt ? "Todos (60)" : "Todos (60)"}
                        </button>
                        {MOTTO_VERBS.map((v) => (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => setSelectedVerb(v.key)}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${selectedVerb === v.key
                                        ? "border-cyan-300 bg-cyan-400/20 text-cyan-100"
                                        : "border-white/15 bg-white/5 text-slate-300 hover:border-white/30"
                                    }`}
                            >
                                {v.label[locale]}
                            </button>
                        ))}
                    </div>

                    {activeVerbMeta && (
                        <p className="mt-2 text-xs text-cyan-200/90">
                            {activeVerbMeta.question[locale]}
                        </p>
                    )}

                    <input
                        type="search"
                        value={mottoQuery}
                        onChange={(e) => setMottoQuery(e.target.value)}
                        placeholder={
                            isPt ? "Filtrar lemas por palavra..." : "Filtrar lemas por palabra..."
                        }
                        className="mt-2.5 w-full rounded-lg border border-white/15 bg-[#050b1d] px-3 py-1.5 text-xs text-white placeholder:text-slate-400"
                    />

                    <div className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto pr-1">
                        {filteredMottos.map((m) => {
                            const active = store.yearMotto === m.text[locale];
                            return (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => store.setYearMotto(m.text[locale])}
                                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${active
                                            ? "border-cyan-300 bg-cyan-400/15 text-white"
                                            : "border-white/10 bg-white/5 text-slate-200 hover:border-cyan-300/40"
                                        }`}
                                >
                                    {m.text[locale]}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-white">
                        {tCommon("paperLabel")}
                        <select
                            value={store.paper_size}
                            onChange={(e) => store.setPaperSize(e.target.value as PaperSize)}
                            className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2.5 text-sm font-normal text-white"
                        >
                            <option value="letter">{tCommon("paperLetter")}</option>
                            <option value="a4">{tCommon("paperA4")}</option>
                        </select>
                    </label>

                    <label className="flex flex-col gap-1.5 text-sm font-semibold text-white">
                        {tCommon("weekStartLabel")}
                        <select
                            value={store.week_start}
                            onChange={(e) => store.setWeekStart(e.target.value as WeekStart)}
                            className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2.5 text-sm font-normal text-white"
                        >
                            <option value="monday">{tCommon("weekStartMonday")}</option>
                            <option value="sunday">{tCommon("weekStartSunday")}</option>
                        </select>
                    </label>
                </div>

                <div>
                    <span className="block text-sm font-semibold text-white">
                        {t("themePresetsLabel")}
                    </span>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {STRUCTURAL_THEME_PRESETS.map((preset) => {
                            const selected =
                                store.primaryColor.toUpperCase() ===
                                preset.primaryColor.toUpperCase() &&
                                store.accentColor.toUpperCase() ===
                                preset.accentColor.toUpperCase();
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() =>
                                        store.setThemePreset({
                                            paletteId: preset.paletteId,
                                            primaryColor: preset.primaryColor,
                                            accentColor: preset.accentColor,
                                        })
                                    }
                                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${selected
                                            ? "border-cyan-300 bg-cyan-400/10 ring-1 ring-cyan-300/40"
                                            : "border-white/15 bg-white/5 hover:border-white/30"
                                        }`}
                                >
                                    <div className="flex shrink-0 overflow-hidden rounded-md border border-white/20">
                                        <span
                                            className="h-7 w-4"
                                            style={{ backgroundColor: preset.primaryColor }}
                                        />
                                        <span
                                            className="h-7 w-4"
                                            style={{ backgroundColor: preset.accentColor }}
                                        />
                                    </div>
                                    <span className="text-xs font-semibold text-white">
                                        {preset.name[locale]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/12 bg-[#060e26]/80 p-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-200">
                        {t("primaryColorLabel")}
                        <div className="flex items-center gap-2.5">
                            <input
                                type="color"
                                value={store.primaryColor}
                                onChange={(e) => store.setPrimaryColor(e.target.value)}
                                className="h-9 w-12 cursor-pointer rounded border border-white/20 bg-white p-0.5"
                            />
                            <span
                                className="rounded px-2.5 py-1 text-xs font-bold"
                                style={{
                                    backgroundColor: clampedPrimary,
                                    color: getReadableTextColor(clampedPrimary),
                                }}
                            >
                                2027 · {clampedPrimary}
                            </span>
                            <span className="text-[11px] text-slate-400">
                                WCAG {primaryContrast}:1
                            </span>
                        </div>
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-200">
                        {t("accentColorLabel")}
                        <div className="flex items-center gap-2.5">
                            <input
                                type="color"
                                value={store.accentColor}
                                onChange={(e) => store.setAccentColor(e.target.value)}
                                className="h-9 w-12 cursor-pointer rounded border border-white/20 bg-white p-0.5"
                            />
                            <span
                                className="rounded px-2.5 py-1 text-xs font-bold"
                                style={{
                                    backgroundColor: clampedAccent,
                                    color: getReadableTextColor(clampedAccent),
                                }}
                            >
                                Q2 · {clampedAccent}
                            </span>
                            <span className="text-[11px] text-slate-400">
                                WCAG {accentContrast}:1
                            </span>
                        </div>
                    </label>
                </div>

                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={onNext}
                        className="rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-2.5 text-sm font-extrabold text-[#041024] transition hover:brightness-105"
                    >
                        {t("next")} →
                    </button>
                </div>
            </div>

            {/* Mini-calendario en vivo */}
            <aside className="lg:col-span-4">
                <div className="sticky top-24 overflow-hidden rounded-2xl border border-white/20 bg-white text-neutral-900 shadow-2xl">
                    <div
                        className="px-4 py-3"
                        style={{
                            backgroundColor: clampedPrimary,
                            color: getReadableTextColor(clampedPrimary),
                        }}
                    >
                        <div className="flex items-center justify-between text-xs font-bold opacity-90">
                            <span>2027</span>
                            <span className="uppercase">{store.paper_size}</span>
                        </div>
                        <p className="mt-1 truncate text-base font-extrabold">
                            {store.display_name.trim() ||
                                (isPt ? "Seu Nome 2027" : "Tu Nombre 2027")}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] opacity-90">
                            {store.yearMotto ||
                                (isPt ? "Seu lema do ano…" : "Tu lema del año…")}
                        </p>
                    </div>
                    <div className="p-4">
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                "ENE", "FEB", "MAR", "ABR", "MAY", "JUN",
                                "JUL", "AGO", "SEP", "OCT", "NOV", "DIC",
                            ].map((m, idx) => (
                                <div
                                    key={m}
                                    className="rounded-md border border-neutral-200 p-1.5"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-bold text-neutral-700">
                                            {m}
                                        </span>
                                        <span
                                            className="h-1.5 w-1.5 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    idx % 2 === 0 ? clampedPrimary : clampedAccent,
                                            }}
                                        />
                                    </div>
                                    <div className="mt-1 grid grid-cols-5 gap-0.5">
                                        {Array.from({ length: 10 }).map((_, d) => (
                                            <span
                                                key={d}
                                                className="h-1 rounded-[1px] bg-neutral-200"
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="mt-3 text-center text-[10px] font-medium text-neutral-500">
                            {isPt
                                ? "Prévia segura para impressão em papel claro"
                                : "Vista previa segura para impresión en papel claro"}
                        </p>
                    </div>
                </div>
            </aside>
        </section>
    );
}