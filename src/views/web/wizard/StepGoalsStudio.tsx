"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
    suggestShortLabel,
    type CalendarGoalInput,
} from "@/core/calendar-engine";
import { COSMIC_AREA_VISUALS, type ResolvedTheme } from "@/core/palettes";
import { CURATED_GOAL_TEMPLATES, type GoalTemplate } from "@/core/templates";
import {
    LIFE_AREAS,
    type LifeArea,
    type Locale,
} from "@/models/schemas/common.schema";
import {
    CURRENCIES,
    formatFinancialBadge,
    type Currency,
    type GoalKind,
} from "@/models/schemas/goal.schema";
import { useCalendarStore } from "@/store/useCalendarStore";
import { AreaHexagons } from "./AreaHexagons";
import { DEFAULT_GOAL_FORM, type GoalFormState } from "./types";

export interface StepGoalsStudioProps {
    locale: Locale;
    theme: ResolvedTheme;
    goalForm: GoalFormState;
    setGoalForm: React.Dispatch<React.SetStateAction<GoalFormState>>;
    goalsByArea: Record<LifeArea, number>;
    pendingAiGoals: CalendarGoalInput[];
    aiInput: string;
    setAiInput: (v: string) => void;
    aiParseLoading: boolean;
    aiParseNotice: { kind: "ok" | "fallback"; text: string } | null;
    onSubmitGoal: (e: React.FormEvent) => void;
    onEditGoal: (goal: CalendarGoalInput) => void;
    onAddTemplate: (tpl: GoalTemplate) => void;
    onAiParseGoals: () => void;
    onPrev: () => void;
    onNext: () => void;
}

export function StepGoalsStudio({
    locale,
    theme,
    goalForm,
    setGoalForm,
    goalsByArea,
    pendingAiGoals,
    aiInput,
    setAiInput,
    aiParseLoading,
    aiParseNotice,
    onSubmitGoal,
    onEditGoal,
    onAddTemplate,
    onAiParseGoals,
    onPrev,
    onNext,
}: StepGoalsStudioProps) {
    const t = useTranslations("wizard");
    const tAreas = useTranslations("areas");
    const tKinds = useTranslations("kinds");
    const tWeekdays = useTranslations("weekdaysShort");
    const tAreaGuides = useTranslations("areaGuides");
    const store = useCalendarStore();
    const isPt = locale === "pt-BR";

    const weekdayOrder = useMemo(
        () =>
            store.week_start === "monday"
                ? [1, 2, 3, 4, 5, 6, 0]
                : [0, 1, 2, 3, 4, 5, 6],
        [store.week_start]
    );

    const areaLabels = useMemo(
        () =>
            LIFE_AREAS.reduce(
                (acc, area) => {
                    acc[area] = tAreas(area);
                    return acc;
                },
                {} as Record<LifeArea, string>
            ),
        [tAreas]
    );

    const underTwoAreas = useMemo(
        () => LIFE_AREAS.filter((area) => goalsByArea[area] < 2),
        [goalsByArea]
    );

    const maxAreaCount = Math.max(2, ...Object.values(goalsByArea));

    const handleToggleDay = (dow: number) => {
        setGoalForm((prev) => {
            const exists = prev.daysOfWeek.includes(dow);
            return {
                ...prev,
                daysOfWeek: exists
                    ? prev.daysOfWeek.filter((d) => d !== dow)
                    : [...prev.daysOfWeek, dow].sort((a, b) => a - b),
            };
        });
    };

    return (
        <div className="space-y-6 text-slate-100">
            {/* Centro de IA */}
            <section className="rounded-2xl border border-cyan-300/25 bg-[#0a1533]/90 p-5 text-center shadow-xl backdrop-blur-xl sm:p-7">
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                    {isPt
                        ? "Descreva as metas que quer realizar em 2027"
                        : "Descríbete las metas que quieres realizar este año 2027"}
                </h2>
                <p className="mx-auto mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
                    {isPt
                        ? "A IA organiza suas metas base. Depois você revisa e aprova cada uma antes de gerar a prévia."
                        : "La IA organiza tus metas base. Luego revisas y aceptas cada una antes de pasar a la vista previa."}
                </p>

                <div className="mx-auto mt-4 flex max-w-3xl flex-col gap-2.5 sm:flex-row">
                    <input
                        type="text"
                        maxLength={500}
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        placeholder={t("aiPromptPlaceholder")}
                        className="flex-1 rounded-xl border border-cyan-300/35 bg-[#050b1d] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
                    />
                    <button
                        type="button"
                        disabled={aiParseLoading || aiInput.trim().length < 3}
                        onClick={onAiParseGoals}
                        className="shrink-0 rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-xs font-extrabold text-[#041024] transition hover:brightness-105 disabled:opacity-50"
                    >
                        {aiParseLoading ? t("aiOrganizing") : t("aiOrganizeBtn")}
                    </button>
                </div>

                {aiParseNotice && (
                    <p
                        className={`mt-2.5 text-xs font-medium ${aiParseNotice.kind === "ok" ? "text-emerald-300" : "text-amber-300"
                            }`}
                    >
                        {aiParseNotice.text}
                    </p>
                )}
            </section>

            {/* 6 Hexágonos dinámicos segmentados */}
            <section className="rounded-2xl border border-white/12 bg-[#071028]/80 p-4 backdrop-blur sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                        {isPt
                            ? "Hexágonos por área (segmentados pelas suas metas)"
                            : "Hexágonos por área (segmentados según tus metas)"}
                    </span>
                    <span className="text-[11px] text-slate-300">
                        {isPt
                            ? "Âmbar = pendente de aprovação · Cor viva = aprovada"
                            : "Ámbar = pendiente de aceptar · Color vivo = aprobada"}
                    </span>
                </div>
                <AreaHexagons
                    goals={store.goals}
                    selectedArea={goalForm.area}
                    areaLabels={areaLabels}
                    onSelectArea={(area) => setGoalForm((p) => ({ ...p, area }))}
                    isPt={isPt}
                />
            </section>

            {/* Advertencia suave no bloqueante (< 2 metas por área) */}
            {underTwoAreas.length > 0 && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
                    <strong>
                        {isPt ? "Sugestão de equilíbrio: " : "Sugerencia de equilibrio: "}
                    </strong>
                    {isPt
                        ? `Você tem menos de 2 metas em: ${underTwoAreas.map((a) => tAreas(a)).join(", ")}. Se for intencional, pode continuar normalmente.`
                        : `Tienes menos de 2 metas en: ${underTwoAreas.map((a) => tAreas(a)).join(", ")}. Si es intencional, puedes continuar sin problema.`}
                </div>
            )}

            {/* Cola de aceptación obligatoria para metas IA */}
            {pendingAiGoals.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/45 bg-amber-400/15 px-4 py-3 text-xs text-amber-100">
                    <span>
                        {isPt
                            ? `${pendingAiGoals.length} meta(s) criada(s) por IA aguardando sua confirmação.`
                            : `${pendingAiGoals.length} meta(s) creada(s) por IA esperando tu aceptación.`}
                    </span>
                    <button
                        type="button"
                        onClick={() => store.approveAllAiGoals()}
                        className="rounded-lg bg-amber-300 px-3 py-1.5 text-xs font-bold text-[#041024] hover:bg-amber-200"
                    >
                        {isPt ? "Aceitar todas as metas IA" : "Aceptar todas las metas IA"}
                    </button>
                </div>
            )}

            {/* Formulario + Lista + Gráfica de barras */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-white/12 bg-[#0a1533]/85 p-5 shadow-xl lg:col-span-5">
                    <h2 className="text-lg font-bold text-white">
                        {goalForm.editingId ? t("editGoalTitle") : t("addGoalTitle")}
                    </h2>

                    <form onSubmit={onSubmitGoal} className="mt-4 space-y-3.5">
                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                            {t("goalAreaLabel")}
                            <select
                                value={goalForm.area}
                                onChange={(e) =>
                                    setGoalForm((p) => ({
                                        ...p,
                                        area: e.target.value as LifeArea,
                                    }))
                                }
                                className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                            >
                                {LIFE_AREAS.map((area) => (
                                    <option key={area} value={area}>
                                        {tAreas(area)}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <div
                            className="rounded-lg border border-white/10 bg-[#060e26] px-3 py-2 text-[11px] text-slate-300"
                            style={{
                                borderLeftWidth: 3,
                                borderLeftColor: theme.areas[goalForm.area].color,
                            }}
                        >
                            <p className="font-semibold text-white">
                                {tAreaGuides(`${goalForm.area}.tip`)}
                            </p>
                            <p className="mt-0.5">{tAreaGuides(`${goalForm.area}.examples`)}</p>
                        </div>

                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                            {t("goalKindLabel")}
                            <select
                                value={goalForm.kind}
                                onChange={(e) =>
                                    setGoalForm((p) => ({
                                        ...p,
                                        kind: e.target.value as GoalKind,
                                    }))
                                }
                                className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                            >
                                <option value="milestone">{tKinds("milestone")}</option>
                                <option value="phase">{tKinds("phase")}</option>
                                <option value="habit">{tKinds("habit")}</option>
                            </select>
                        </label>

                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                            {t("goalTitleLabel")}
                            <input
                                type="text"
                                value={goalForm.title}
                                onChange={(e) => {
                                    const nextTitle = e.target.value;
                                    setGoalForm((p) => ({
                                        ...p,
                                        title: nextTitle,
                                        short_label:
                                            p.short_label === "" ||
                                                p.short_label === suggestShortLabel(p.title, 20)
                                                ? suggestShortLabel(nextTitle, 20)
                                                : p.short_label,
                                    }));
                                }}
                                placeholder={t("goalTitlePlaceholder")}
                                maxLength={160}
                                className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                            {t("shortLabelField")}
                            <input
                                type="text"
                                value={goalForm.short_label}
                                onChange={(e) =>
                                    setGoalForm((p) => ({
                                        ...p,
                                        short_label: e.target.value.slice(0, 20),
                                    }))
                                }
                                maxLength={20}
                                className="rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                            />
                        </label>

                        {/* Campo financiero opcional (importe + moneda) */}
                        <div className="grid grid-cols-3 gap-2 rounded-lg border border-amber-300/20 bg-amber-400/5 p-2.5">
                            <label className="col-span-2 flex flex-col gap-1 text-[11px] font-semibold text-amber-200">
                                {isPt ? "Valor / Importe (opcional)" : "Importe financiero (opcional)"}
                                <input
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={goalForm.amount}
                                    onChange={(e) =>
                                        setGoalForm((p) => ({ ...p, amount: e.target.value }))
                                    }
                                    placeholder="1500"
                                    className="rounded-md border border-white/20 bg-[#050b1d] px-2.5 py-1.5 text-sm text-white"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-[11px] font-semibold text-amber-200">
                                {isPt ? "Moeda" : "Moneda"}
                                <select
                                    value={goalForm.currency}
                                    onChange={(e) =>
                                        setGoalForm((p) => ({
                                            ...p,
                                            currency: e.target.value as Currency,
                                        }))
                                    }
                                    className="rounded-md border border-white/20 bg-[#050b1d] px-2 py-1.5 text-sm text-white"
                                >
                                    {CURRENCIES.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        {(goalForm.kind === "milestone" || goalForm.kind === "phase") && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                                    {t("startDateLabel")}
                                    <input
                                        type="date"
                                        min="2027-01-01"
                                        max="2027-12-31"
                                        value={goalForm.start_date}
                                        onChange={(e) =>
                                            setGoalForm((p) => ({ ...p, start_date: e.target.value }))
                                        }
                                        className="rounded-lg border border-white/20 bg-[#050b1d] px-2.5 py-2 text-sm text-white"
                                    />
                                </label>
                                {goalForm.kind === "phase" && (
                                    <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
                                        {t("endDateLabel")}
                                        <input
                                            type="date"
                                            min="2027-01-01"
                                            max="2027-12-31"
                                            value={goalForm.end_date}
                                            onChange={(e) =>
                                                setGoalForm((p) => ({ ...p, end_date: e.target.value }))
                                            }
                                            className="rounded-lg border border-white/20 bg-[#050b1d] px-2.5 py-2 text-sm text-white"
                                        />
                                    </label>
                                )}
                            </div>
                        )}

                        {goalForm.kind === "habit" && (
                            <div className="space-y-2">
                                <select
                                    value={goalForm.frequency}
                                    onChange={(e) =>
                                        setGoalForm((p) => ({
                                            ...p,
                                            frequency: e.target.value as
                                                | "weekly"
                                                | "daily"
                                                | "monthly",
                                        }))
                                    }
                                    className="w-full rounded-lg border border-white/20 bg-[#050b1d] px-3 py-2 text-sm text-white"
                                >
                                    <option value="weekly">{t("freqWeekly")}</option>
                                    <option value="daily">{t("freqDaily")}</option>
                                    <option value="monthly">{t("freqMonthly")}</option>
                                </select>
                                {goalForm.frequency === "weekly" && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {weekdayOrder.map((dow) => (
                                            <button
                                                key={dow}
                                                type="button"
                                                onClick={() => handleToggleDay(dow)}
                                                className={`rounded-md border px-2 py-1 text-xs font-semibold ${goalForm.daysOfWeek.includes(dow)
                                                        ? "border-cyan-300 bg-cyan-400/25 text-white"
                                                        : "border-white/15 bg-white/5 text-slate-300"
                                                    }`}
                                            >
                                                {tWeekdays(String(dow))}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                            <button
                                type="submit"
                                className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-extrabold text-[#041024] hover:bg-cyan-300"
                            >
                                {goalForm.editingId ? t("saveGoal") : t("addGoal")}
                            </button>
                            {goalForm.editingId && (
                                <button
                                    type="button"
                                    onClick={() => setGoalForm(DEFAULT_GOAL_FORM)}
                                    className="rounded-xl border border-white/20 px-3 py-2 text-sm text-slate-200"
                                >
                                    {t("cancelEdit")}
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <div className="space-y-5 lg:col-span-7">
                    {/* Lista de metas */}
                    <section className="rounded-2xl border border-white/12 bg-[#0a1533]/85 p-5 shadow-xl">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-lg font-bold text-white">
                                {t("goalsTitle")}
                            </h2>
                            <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-cyan-200">
                                {t("goalCount", { count: store.goals.length })}
                            </span>
                        </div>

                        {store.goals.length === 0 ? (
                            <p className="mt-4 text-sm text-slate-400">{t("emptyGoals")}</p>
                        ) : (
                            <ul className="mt-4 space-y-2.5">
                                {store.goals.map((goal) => {
                                    const pending =
                                        goal.rule_config?.source === "ai" &&
                                        goal.rule_config?.ai_approved !== true;
                                    const badge = formatFinancialBadge(
                                        goal.rule_config?.amount,
                                        goal.rule_config?.currency
                                    );
                                    const visual = COSMIC_AREA_VISUALS[goal.area];
                                    return (
                                        <li
                                            key={goal.id}
                                            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${pending
                                                    ? "border-amber-300/50 bg-amber-400/10"
                                                    : "border-white/12 bg-[#060e26]/80"
                                                }`}
                                            style={{
                                                borderLeftWidth: 4,
                                                borderLeftColor: pending
                                                    ? visual.pendingStroke
                                                    : visual.glow,
                                            }}
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                                    <span
                                                        className="font-bold"
                                                        style={{ color: visual.glow }}
                                                    >
                                                        {tAreas(goal.area)}
                                                    </span>
                                                    <span className="text-slate-400">
                                                        · {tKinds(goal.kind)}
                                                    </span>
                                                    {badge && (
                                                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                                                            {badge}
                                                        </span>
                                                    )}
                                                    {pending && (
                                                        <span className="rounded bg-amber-300/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                                            {isPt ? "Aprovar IA" : "Aceptar IA"}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 truncate text-sm font-semibold text-white">
                                                    {goal.title}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                {pending && (
                                                    <button
                                                        type="button"
                                                        onClick={() => store.setGoalAiApproved(goal.id, true)}
                                                        className="rounded-md bg-emerald-400 px-2.5 py-1 text-xs font-bold text-[#041024] hover:bg-emerald-300"
                                                    >
                                                        {isPt ? "Aceitar" : "Aceptar"}
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => onEditGoal(goal)}
                                                    className="rounded-md border border-white/20 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/10"
                                                >
                                                    {t("editGoal")}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => store.removeGoal(goal.id)}
                                                    className="rounded-md border border-rose-400/35 px-2.5 py-1 text-xs text-rose-200 hover:bg-rose-500/15"
                                                >
                                                    {t("deleteGoal")}
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>

                    {/* Gráfica de barras por área */}
                    <section className="rounded-2xl border border-white/12 bg-[#0a1533]/85 p-5 shadow-xl">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-200">
                            {isPt ? "Resumo por área (barras)" : "Resumen por área (barras)"}
                        </h3>
                        <div className="mt-3 space-y-2.5">
                            {LIFE_AREAS.map((area) => {
                                const count = goalsByArea[area];
                                const pct = Math.min(100, Math.round((count / maxAreaCount) * 100));
                                return (
                                    <div key={area} className="flex items-center gap-3 text-xs">
                                        <span className="w-24 shrink-0 font-semibold text-slate-200">
                                            {tAreas(area)}
                                        </span>
                                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                                            <div
                                                className="h-full rounded-full transition-all duration-300"
                                                style={{
                                                    width: `${pct}%`,
                                                    backgroundColor: COSMIC_AREA_VISUALS[area].glow,
                                                }}
                                            />
                                        </div>
                                        <span className="w-6 text-right font-mono font-bold text-white">
                                            {count}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Plantillas rápidas */}
                    <section className="rounded-2xl border border-white/12 bg-[#0a1533]/85 p-5">
                        <h3 className="text-sm font-bold text-white">
                            {t("templatesTitle")}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {CURATED_GOAL_TEMPLATES.map((tpl) => {
                                const title = tpl.title[locale];
                                const added = store.goals.some(
                                    (g) => g.title === title && g.area === tpl.area
                                );
                                return (
                                    <button
                                        key={tpl.id}
                                        type="button"
                                        disabled={added}
                                        onClick={() => onAddTemplate(tpl)}
                                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${added
                                                ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-200"
                                                : "border-white/15 bg-white/5 text-slate-200 hover:border-cyan-300/50"
                                            }`}
                                    >
                                        <span
                                            className="h-2 w-2 rounded-full"
                                            style={{
                                                backgroundColor: COSMIC_AREA_VISUALS[tpl.area].glow,
                                            }}
                                        />
                                        <span>{title}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={onPrev}
                            className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                        >
                            ← {t("prev")}
                        </button>
                        <button
                            type="button"
                            onClick={onNext}
                            className="rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-2.5 text-sm font-extrabold text-[#041024] hover:brightness-105"
                        >
                            {t("next")} →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}