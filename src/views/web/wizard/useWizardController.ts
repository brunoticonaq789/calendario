"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
    suggestShortLabel,
    type CalendarGoalInput,
} from "@/core/calendar-engine";
import {
    clampPrintSafeColor,
    getContrastRatio,
    getReadableTextColor,
} from "@/core/color-utils";
import { resolveTheme } from "@/core/palettes";
import {
    getDefaultMonthlyQuote,
    getDefaultYearMotto,
    getMonthKey,
    getNextQuote,
    MONTHLY_QUOTES,
    YEAR_MOTTOS,
} from "@/core/quotes";
import type { GoalTemplate } from "@/core/templates";
import { useRouter } from "@/i18n/navigation";
import { buildHotmartCheckoutUrl } from "@/lib/hotmart";
import {
    LIFE_AREAS,
    isoDateStringSchema,
    type LifeArea,
    type Locale,
} from "@/models/schemas/common.schema";
import type { Currency, GoalKind } from "@/models/schemas/goal.schema";
import {
    CALENDAR_STORAGE_KEY,
    PAYMENT_BROADCAST_CHANNEL,
    useCalendarStore,
} from "@/store/useCalendarStore";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";
import {
    DEFAULT_GOAL_FORM,
    makeLocalId,
    type GoalFormState,
} from "./types";

export function useWizardController(params: {
    messages: RawLocaleMessages;
    locale: Locale;
    appOrigin: string;
}) {
    const { messages, locale, appOrigin } = params;
    const t = useTranslations("wizard");
    const router = useRouter();
    const store = useCalendarStore();

    const [hydrated, setHydrated] = useState(false);
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [goalForm, setGoalForm] = useState<GoalFormState>({
        ...DEFAULT_GOAL_FORM,
        currency: locale === "pt-BR" ? "BRL" : "BOB",
    });
    const [formError, setFormError] = useState<string | null>(null);
    const [saveState, setSaveState] = useState<
        "idle" | "saving" | "saved" | "error"
    >("idle");
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
    const [openingCheckout, setOpeningCheckout] = useState(false);
    const [aiInput, setAiInput] = useState("");
    const [aiParseLoading, setAiParseLoading] = useState(false);
    const [aiParseNotice, setAiParseNotice] = useState<{
        kind: "ok" | "fallback";
        text: string;
    } | null>(null);
    const [aiPlanLoading, setAiPlanLoading] = useState(false);
    const [aiPlanNotice, setAiPlanNotice] = useState<{
        kind: "ok" | "fallback";
        text: string;
    } | null>(null);

    useEffect(() => {
        void Promise.resolve(useCalendarStore.persist.rehydrate()).finally(() => {
            const current = useCalendarStore.getState();
            if (current.locale !== locale) {
                current.setLocale(locale, false);
            }
            if (!current.yearMotto) {
                current.setYearMotto(getDefaultYearMotto(locale));
            }
            setHydrated(true);
        });
    }, [locale]);

    useEffect(() => {
        let channel: BroadcastChannel | null = null;
        if (typeof window !== "undefined" && "BroadcastChannel" in window) {
            channel = new BroadcastChannel(PAYMENT_BROADCAST_CHANNEL);
            channel.onmessage = (
                event: MessageEvent<{
                    type?: string;
                    calendarId?: string;
                    isPremium?: boolean;
                }>
            ) => {
                if (event.data?.type === "PAYMENT_APPROVED" && event.data.isPremium) {
                    useCalendarStore.getState().setIsPremium(true);
                }
            };
        }

        const handleStorage = (event: StorageEvent) => {
            if (event.key !== CALENDAR_STORAGE_KEY || !event.newValue) return;
            try {
                const parsed = JSON.parse(event.newValue) as {
                    state?: { isPremium?: boolean };
                };
                if (parsed.state?.isPremium) {
                    useCalendarStore.getState().setIsPremium(true);
                }
            } catch {
                // Ignore malformed storage entries
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => {
            channel?.close();
            window.removeEventListener("storage", handleStorage);
        };
    }, []);

    const theme = useMemo(
        () =>
            resolveTheme(store.palette, {
                primary_color: store.primaryColor,
                accent_color: store.accentColor,
            }),
        [store.palette, store.primaryColor, store.accentColor]
    );

    const clampedPrimary = clampPrintSafeColor(store.primaryColor);
    const clampedAccent = clampPrintSafeColor(store.accentColor);
    const primaryContrast = getContrastRatio(
        clampedPrimary,
        getReadableTextColor(clampedPrimary)
    ).toFixed(1);
    const accentContrast = getContrastRatio(
        clampedAccent,
        getReadableTextColor(clampedAccent)
    ).toFixed(1);

    const copy = useMemo(() => buildPdfCopy(locale, messages), [locale, messages]);
    const qrUrl = store.calendarId
        ? `${appOrigin.replace(/\/+$/, "")}/${locale}/c/${store.calendarId}`
        : `${appOrigin.replace(/\/+$/, "")}/${locale}/crear`;

    const pendingAiGoals = useMemo(
        () =>
            store.goals.filter(
                (g) =>
                    g.rule_config?.source === "ai" &&
                    g.rule_config?.ai_approved !== true
            ),
        [store.goals]
    );

    const goalsByArea = useMemo(() => {
        const counts: Record<LifeArea, number> = {
            health: 0,
            career: 0,
            finance: 0,
            relationships: 0,
            growth: 0,
            creativity: 0,
        };
        for (const g of store.goals) counts[g.area] += 1;
        return counts;
    }, [store.goals]);

    const coveredAreasCount = useMemo(
        () => LIFE_AREAS.filter((area) => goalsByArea[area] > 0).length,
        [goalsByArea]
    );

    const goalsWithAiPlan = useMemo(
        () => store.goals.filter((g) => Boolean(g.rule_config?.ai_plan)).length,
        [store.goals]
    );

    const handleLocaleSwitch = (nextLocale: Locale) => {
        store.setLocale(nextLocale, true);
        store.setYearMotto(getDefaultYearMotto(nextLocale));
        router.replace("/crear", { locale: nextLocale });
    };

    const handleNextStep = () => {
        setFormError(null);
        if (step === 1 && !store.display_name.trim()) {
            setFormError(t("nameRequired"));
            return;
        }
        if (step === 2 && pendingAiGoals.length > 0) {
            setFormError(
                locale === "pt-BR"
                    ? `Aprove ou edite as ${pendingAiGoals.length} meta(s) geradas pela IA antes de avançar.`
                    : `Acepta o revisa las ${pendingAiGoals.length} meta(s) creadas por IA antes de avanzar.`
            );
            return;
        }
        setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
    };

    const handleRotateYearMotto = () => {
        const next = getNextQuote(YEAR_MOTTOS[locale], store.yearMotto);
        store.setYearMotto(next);
    };

    const handleRotateMonthQuote = (month: number) => {
        const key = getMonthKey(month);
        const current =
            store.monthlyQuotes[key] || getDefaultMonthlyQuote(locale, month);
        const next = getNextQuote(MONTHLY_QUOTES[locale][key] ?? [], current);
        store.setMonthlyQuote(key, next);
    };

    const handleSubmitGoal = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        const trimmedTitle = goalForm.title.trim();
        if (!trimmedTitle) {
            setFormError(t("goalTitleRequired"));
            return;
        }

        if (goalForm.kind === "milestone") {
            if (!isoDateStringSchema.safeParse(goalForm.start_date).success) {
                setFormError(t("invalidDates"));
                return;
            }
        }

        if (goalForm.kind === "phase") {
            const startOk = isoDateStringSchema.safeParse(goalForm.start_date).success;
            const endOk = isoDateStringSchema.safeParse(goalForm.end_date).success;
            if (!startOk || !endOk || goalForm.end_date < goalForm.start_date) {
                setFormError(t("invalidDates"));
                return;
            }
        }

        const cleanShort =
            goalForm.short_label.trim().slice(0, 20) ||
            suggestShortLabel(trimmedTitle, 20);
        const cleanWhy = goalForm.why.trim().slice(0, 160) || undefined;
        const parsedAmount = Number(goalForm.amount.replace(",", "."));
        const validAmount =
            Number.isFinite(parsedAmount) && parsedAmount > 0
                ? parsedAmount
                : undefined;

        const baseMeta = {
            short_label: cleanShort,
            ...(cleanWhy ? { why: cleanWhy } : {}),
            ...(goalForm.template_id ? { template_id: goalForm.template_id } : {}),
            ...(validAmount
                ? { amount: validAmount, currency: goalForm.currency as Currency }
                : {}),
            source: goalForm.source ?? ("manual" as const),
            ...(goalForm.source === "ai" ? { ai_approved: true } : {}),
        };

        const goal: CalendarGoalInput = {
            id: goalForm.editingId ?? makeLocalId(),
            area: goalForm.area,
            kind: goalForm.kind,
            title: trimmedTitle,
            start_date: goalForm.kind === "habit" ? "2027-01-01" : goalForm.start_date,
            end_date:
                goalForm.kind === "milestone"
                    ? null
                    : goalForm.kind === "habit"
                        ? "2027-12-31"
                        : goalForm.end_date,
            rule_config:
                goalForm.kind === "habit"
                    ? goalForm.frequency === "weekly"
                        ? {
                            ...baseMeta,
                            frequency: "weekly",
                            daysOfWeek:
                                goalForm.daysOfWeek.length > 0 ? goalForm.daysOfWeek : [1],
                        }
                        : goalForm.frequency === "monthly"
                            ? {
                                ...baseMeta,
                                frequency: "monthly",
                                dayOfMonth: Math.min(31, Math.max(1, goalForm.dayOfMonth)),
                            }
                            : { ...baseMeta, frequency: "daily" }
                    : baseMeta,
        };

        if (goalForm.editingId) {
            store.updateGoal(goalForm.editingId, goal);
        } else {
            store.addGoal(goal);
        }
        setGoalForm({
            ...DEFAULT_GOAL_FORM,
            area: goalForm.area,
            currency: locale === "pt-BR" ? "BRL" : "BOB",
        });
    };

    const handleEditGoal = (goal: CalendarGoalInput) => {
        setFormError(null);
        setGoalForm({
            editingId: goal.id,
            area: goal.area,
            kind: goal.kind,
            title: goal.title,
            short_label:
                goal.rule_config?.short_label ?? suggestShortLabel(goal.title, 20),
            why: goal.rule_config?.why ?? "",
            template_id: goal.rule_config?.template_id ?? null,
            start_date: goal.start_date ?? "2027-02-10",
            end_date: goal.end_date ?? "2027-02-28",
            frequency: goal.rule_config?.frequency ?? "weekly",
            daysOfWeek: goal.rule_config?.daysOfWeek ?? [1, 3, 5],
            dayOfMonth: goal.rule_config?.dayOfMonth ?? 1,
            amount: goal.rule_config?.amount ? String(goal.rule_config.amount) : "",
            currency:
                goal.rule_config?.currency ?? (locale === "pt-BR" ? "BRL" : "BOB"),
            source: goal.rule_config?.source,
            ai_approved: goal.rule_config?.ai_approved,
        });
    };

    const handleAddTemplate = (tpl: GoalTemplate) => {
        const title = tpl.title[locale];
        if (store.goals.some((g) => g.title === title && g.area === tpl.area)) {
            return;
        }
        store.addGoal({
            id: makeLocalId(),
            area: tpl.area,
            kind: tpl.kind,
            title,
            start_date: tpl.start_date ?? null,
            end_date: tpl.end_date ?? null,
            rule_config: {
                ...(tpl.rule_config ?? {}),
                short_label: tpl.shortLabel[locale],
                template_id: tpl.id,
                source: "template",
            },
        });
    };

    const handleAiParseGoals = async () => {
        const trimmed = aiInput.trim();
        if (trimmed.length < 3) return;
        setAiParseLoading(true);
        setAiParseNotice(null);

        try {
            const res = await fetch("/api/ai/parse-goals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: trimmed.slice(0, 500), locale }),
            });

            const data = (await res.json()) as {
                fallback?: boolean;
                goals?: Array<{
                    title: string;
                    short_label: string;
                    area: LifeArea;
                    kind: GoalKind;
                    date_start?: string | null;
                    date_end?: string | null;
                    weekdays?: number[];
                    why?: string;
                }>;
                year_motto?: string;
            };

            if (!res.ok || data.fallback || !data.goals || data.goals.length === 0) {
                setAiParseNotice({ kind: "fallback", text: t("aiFallbackNotice") });
                return;
            }

            for (const parsed of data.goals) {
                store.addGoal({
                    id: makeLocalId(),
                    area: parsed.area,
                    kind: parsed.kind,
                    title: parsed.title,
                    start_date:
                        parsed.kind === "habit"
                            ? parsed.date_start ?? "2027-01-01"
                            : parsed.date_start ?? "2027-02-10",
                    end_date:
                        parsed.kind === "milestone"
                            ? null
                            : parsed.date_end ?? "2027-12-31",
                    rule_config: {
                        short_label: parsed.short_label,
                        source: "ai",
                        ai_approved: false,
                        ...(parsed.why ? { why: parsed.why } : {}),
                        ...(parsed.kind === "habit"
                            ? {
                                frequency: "weekly" as const,
                                daysOfWeek:
                                    parsed.weekdays && parsed.weekdays.length > 0
                                        ? parsed.weekdays
                                        : [1, 3, 5],
                            }
                            : {}),
                    },
                });
            }

            if (data.year_motto && !store.yearMotto.trim()) {
                store.setYearMotto(data.year_motto);
            }
            setAiInput("");
            setAiParseNotice({
                kind: "ok",
                text: t("aiParsedOk", { count: data.goals.length }),
            });
        } catch {
            setAiParseNotice({ kind: "fallback", text: t("aiFallbackNotice") });
        } finally {
            setAiParseLoading(false);
        }
    };

    const persistToServer = useCallback(async (): Promise<{
        id: string;
        draftToken: string;
    } | null> => {
        setSaveState("saving");
        setSaveMessage(null);

        const state = useCalendarStore.getState();
        const cleanMonthlyQuotes: Record<string, string> = {};
        for (const [k, v] of Object.entries(state.monthlyQuotes)) {
            if (v.trim()) cleanMonthlyQuotes[k] = v.trim().slice(0, 90);
        }

        const payload = {
            display_name: state.display_name.trim() || copy.brand,
            email: state.email.trim() || undefined,
            locale: state.locale,
            paper_size: state.paper_size,
            week_start: state.week_start,
            theme_config: {
                paletteId: state.palette,
                showWeekNumbers: false,
                primary_color: clampPrintSafeColor(state.primaryColor),
                accent_color: clampPrintSafeColor(state.accentColor),
                ...(state.yearMotto.trim()
                    ? { year_motto: state.yearMotto.trim().slice(0, 90) }
                    : {}),
                ...(Object.keys(cleanMonthlyQuotes).length > 0
                    ? { monthly_quotes: cleanMonthlyQuotes }
                    : {}),
            },
            goals: state.goals.map((g) => ({
                area: g.area,
                title: g.title,
                kind: g.kind,
                start_date: g.start_date ?? null,
                end_date: g.end_date ?? null,
                rule_config: g.rule_config ?? null,
            })),
        };

        try {
            if (state.calendarId && state.draftToken) {
                const res = await fetch(
                    `/api/calendars/${encodeURIComponent(state.calendarId)}`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            "x-draft-token": state.draftToken,
                        },
                        body: JSON.stringify(payload),
                    }
                );

                if (res.ok) {
                    const data = (await res.json()) as {
                        id: string;
                        is_premium: boolean;
                    };
                    state.setIsPremium(data.is_premium);
                    setSaveState("saved");
                    setSaveMessage(t("savedOk"));
                    return { id: data.id, draftToken: state.draftToken };
                }
            }

            const res = await fetch("/api/calendars", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                setSaveState("error");
                setSaveMessage(t("saveError"));
                return null;
            }

            const data = (await res.json()) as {
                id: string;
                draft_token: string;
                is_premium: boolean;
            };
            state.setCalendarCredentials({
                calendarId: data.id,
                draftToken: data.draft_token,
                isPremium: data.is_premium,
            });
            setSaveState("saved");
            setSaveMessage(t("savedOk"));
            return { id: data.id, draftToken: data.draft_token };
        } catch {
            setSaveState("error");
            setSaveMessage(t("saveError"));
            return null;
        }
    }, [copy.brand, t]);

    const handleAiActionPlan = async () => {
        setAiPlanLoading(true);
        setAiPlanNotice(null);

        try {
            const saved = await persistToServer();
            if (!saved) {
                setAiPlanNotice({ kind: "fallback", text: t("aiActionPlanFallback") });
                return;
            }

            const res = await fetch("/api/ai/action-plan", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-draft-token": saved.draftToken,
                },
                body: JSON.stringify({
                    calendarId: saved.id,
                    draftToken: saved.draftToken,
                }),
            });

            const data = (await res.json()) as {
                fallback?: boolean;
                plans?: Record<
                    string,
                    { tactics: string[]; first_steps: string[]; plan_b: string }
                >;
            };

            if (!res.ok || data.fallback || !data.plans) {
                setAiPlanNotice({ kind: "fallback", text: t("aiActionPlanFallback") });
                return;
            }

            const pubRes = await fetch(
                `/api/calendars/${encodeURIComponent(saved.id)}`,
                { cache: "no-store" }
            );
            if (pubRes.ok) {
                const pubData = (await pubRes.json()) as {
                    goals?: CalendarGoalInput[];
                };
                if (Array.isArray(pubData.goals)) {
                    useCalendarStore.getState().setGoals(pubData.goals);
                }
            }

            setAiPlanNotice({ kind: "ok", text: t("aiActionPlanOk") });
        } catch {
            setAiPlanNotice({ kind: "fallback", text: t("aiActionPlanFallback") });
        } finally {
            setAiPlanLoading(false);
        }
    };

    const handleUnlockCheckout = async () => {
        setCheckoutMessage(null);
        setOpeningCheckout(true);

        try {
            const saved = await persistToServer();
            if (!saved) {
                setOpeningCheckout(false);
                return;
            }

            const state = useCalendarStore.getState();
            const checkoutUrl = buildHotmartCheckoutUrl({
                locale: state.locale,
                draftToken: saved.draftToken,
                name: state.display_name,
                email: state.email,
            });

            if (!checkoutUrl) {
                setCheckoutMessage(t("checkoutMissing"));
                setOpeningCheckout(false);
                return;
            }

            window.open(checkoutUrl, "_blank", "noopener,noreferrer");
            setCheckoutMessage(t("checkoutOpenedHint"));
        } finally {
            setOpeningCheckout(false);
        }
    };

    const handleVerifyPayment = async () => {
        const state = useCalendarStore.getState();
        if (!state.calendarId) {
            state.setPaymentCheckStatus("pending");
            return;
        }
        state.setPaymentCheckStatus("checking");
        try {
            const res = await fetch(
                `/api/calendars/${encodeURIComponent(state.calendarId)}`,
                { cache: "no-store" }
            );
            if (!res.ok) {
                state.setPaymentCheckStatus("error");
                return;
            }
            const data = (await res.json()) as { is_premium?: boolean };
            if (data.is_premium) {
                state.setIsPremium(true);
            } else {
                state.setPaymentCheckStatus("pending");
            }
        } catch {
            state.setPaymentCheckStatus("error");
        }
    };

    return {
        store,
        hydrated,
        step,
        setStep,
        goalForm,
        setGoalForm,
        formError,
        saveState,
        saveMessage,
        checkoutMessage,
        openingCheckout,
        aiInput,
        setAiInput,
        aiParseLoading,
        aiParseNotice,
        aiPlanLoading,
        aiPlanNotice,
        theme,
        clampedPrimary,
        clampedAccent,
        primaryContrast,
        accentContrast,
        copy,
        qrUrl,
        pendingAiGoals,
        goalsByArea,
        coveredAreasCount,
        goalsWithAiPlan,
        handleLocaleSwitch,
        handleNextStep,
        handleRotateYearMotto,
        handleRotateMonthQuote,
        handleSubmitGoal,
        handleEditGoal,
        handleAddTemplate,
        handleAiParseGoals,
        persistToServer,
        handleAiActionPlan,
        handleUnlockCheckout,
        handleVerifyPayment,
    };
}