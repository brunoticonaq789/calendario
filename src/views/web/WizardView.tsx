"use client";

import dynamic from "next/dynamic";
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
import {
  resolveTheme,
  STRUCTURAL_THEME_PRESETS,
} from "@/core/palettes";
import {
  getDefaultMonthlyQuote,
  getDefaultYearMotto,
  getMonthKey,
  getNextQuote,
  MONTHLY_QUOTES,
  YEAR_MOTTOS,
} from "@/core/quotes";
import { CURATED_GOAL_TEMPLATES, type GoalTemplate } from "@/core/templates";
import { Link, useRouter } from "@/i18n/navigation";
import { buildHotmartCheckoutUrl } from "@/lib/hotmart";
import {
  LIFE_AREAS,
  isoDateStringSchema,
  type LifeArea,
  type Locale,
  type PaperSize,
  type WeekStart,
} from "@/models/schemas/common.schema";
import type { GoalKind } from "@/models/schemas/goal.schema";
import {
  CALENDAR_STORAGE_KEY,
  PAYMENT_BROADCAST_CHANNEL,
  useCalendarStore,
} from "@/store/useCalendarStore";
import { buildPdfCopy, type RawLocaleMessages } from "@/views/pdf/pdf-copy";

const PdfPreviewClient = dynamic(
  () => import("@/views/pdf/PdfPreviewClient"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[70vh] w-full items-center justify-center rounded-2xl border border-dashed border-emerald-900/20 bg-white text-sm text-neutral-500">
        Preparando vista previa PDF vectorial…
      </div>
    ),
  }
);

export interface WizardViewProps {
  messages: RawLocaleMessages;
  locale: Locale;
  appOrigin: string;
}

interface GoalFormState {
  editingId: string | null;
  area: LifeArea;
  kind: GoalKind;
  title: string;
  short_label: string;
  why: string;
  template_id: string | null;
  start_date: string;
  end_date: string;
  frequency: "weekly" | "daily" | "monthly";
  daysOfWeek: number[];
  dayOfMonth: number;
}

const DEFAULT_GOAL_FORM: GoalFormState = {
  editingId: null,
  area: "health",
  kind: "milestone",
  title: "",
  short_label: "",
  why: "",
  template_id: null,
  start_date: "2027-02-10",
  end_date: "2027-02-28",
  frequency: "weekly",
  daysOfWeek: [1, 3, 5],
  dayOfMonth: 1,
};

function makeLocalId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function WizardView({ messages, locale, appOrigin }: WizardViewProps) {
  const t = useTranslations("wizard");
  const tCommon = useTranslations("common");
  const tAreas = useTranslations("areas");
  const tKinds = useTranslations("kinds");
  const tWeekdays = useTranslations("weekdaysShort");
  const tMonths = useTranslations("months");
  const tAreaGuides = useTranslations("areaGuides");
  const router = useRouter();

  const store = useCalendarStore();
  const isPt = locale === "pt-BR";

  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goalForm, setGoalForm] = useState<GoalFormState>(DEFAULT_GOAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [openingCheckout, setOpeningCheckout] = useState(false);
  const [quotesOpen, setQuotesOpen] = useState(false);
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

  const weekdayOrder = useMemo(
    () =>
      store.week_start === "monday"
        ? [1, 2, 3, 4, 5, 6, 0]
        : [0, 1, 2, 3, 4, 5, 6],
    [store.week_start]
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

    const baseMeta = {
      short_label: cleanShort,
      ...(cleanWhy ? { why: cleanWhy } : {}),
      ...(goalForm.template_id ? { template_id: goalForm.template_id } : {}),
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
    setGoalForm(DEFAULT_GOAL_FORM);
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
    });
  };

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
      },
    });
  };

  const handleLoadStarterPack = () => {
    for (const tpl of CURATED_GOAL_TEMPLATES.slice(0, 3)) {
      handleAddTemplate(tpl);
    }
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

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-neutral-500">
        {t("previewLoading")}
      </main>
    );
  }

  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="min-h-screen bg-[#f6f3ec] pb-20 text-neutral-900">
      {/* Studio Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/15 bg-[#062324]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ring-1 ring-white/20"
              style={{
                backgroundColor: theme.headerBg,
                color: theme.headerInk,
              }}
            >
              27
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight">
                {tCommon("brand")}
              </span>
              <span className="block text-[11px] text-emerald-200/75">
                {isPt ? "Estúdio 2027 · Calendário & Livro" : "Estudio 2027 · Calendario y Libro"}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLocaleSwitch("es")}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${locale === "es"
                  ? "border-emerald-400 bg-emerald-400 text-[#041819]"
                  : "border-white/20 bg-white/5 text-white hover:bg-white/15"
                }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => handleLocaleSwitch("pt-BR")}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${locale === "pt-BR"
                  ? "border-emerald-400 bg-emerald-400 text-[#041819]"
                  : "border-white/20 bg-white/5 text-white hover:bg-white/15"
                }`}
            >
              PT-BR
            </button>
          </div>
        </div>
        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Title & Live Telemetry Strip */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-950">
              {isPt ? "Passo" : "Paso"} {step} / 3
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              {t("title")}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">{t("subtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-semibold text-neutral-800 shadow-2xs">
              {store.goals.length} {isPt ? "metas" : "metas"}
            </span>
            <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-semibold text-neutral-800 shadow-2xs">
              {coveredAreasCount}/6 {isPt ? "áreas" : "áreas"}
            </span>
            <span className="rounded-lg border border-emerald-900/15 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-950">
              {isPt ? "Livro IA:" : "Libro IA:"} {goalsWithAiPlan}/{store.goals.length}
            </span>
            <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-semibold uppercase text-neutral-700">
              {store.paper_size}
            </span>
          </div>
        </div>

        {/* Stepper */}
        <nav className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
          {([1, 2, 3] as const).map((s) => {
            const label =
              s === 1 ? t("step1") : s === 2 ? t("step2") : t("step3");
            const active = step === s;
            const completed = step > s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStep(s)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-center text-xs font-semibold transition sm:px-4 sm:text-sm ${active
                    ? "border-emerald-900 bg-emerald-900 text-white shadow-sm"
                    : completed
                      ? "border-emerald-800/25 bg-emerald-50 text-emerald-950"
                      : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"
                  }`}
              >
                {completed && (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-[10px] text-white">
                    ✓
                  </span>
                )}
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {store.isPremium && (
          <div className="mb-6 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950">
            {t("unlockedBanner")}
          </div>
        )}

        {formError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800">
            {formError}
          </div>
        )}

        {/* STEP 1: Format, 2-tone Theme, Color Pickers & Year Motto */}
        {step === 1 && (
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs sm:p-7">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-800 md:col-span-2">
                {tCommon("displayNameLabel")}
                <input
                  type="text"
                  value={store.display_name}
                  onChange={(e) => store.setDisplayName(e.target.value)}
                  placeholder={t("namePlaceholder")}
                  className="rounded-lg border border-neutral-300 px-3.5 py-2.5 text-base font-normal text-neutral-900 focus:border-emerald-700 focus:outline-none"
                />
                <span className="text-xs font-normal text-neutral-500">
                  {t("nameHint")}
                </span>
              </label>

              {/* Year Motto */}
              <div className="md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-neutral-800">
                    {t("yearMottoLabel")}
                  </label>
                  <button
                    type="button"
                    onClick={handleRotateYearMotto}
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-1 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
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
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm font-normal text-neutral-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <label className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-800">
                {tCommon("paperLabel")}
                <select
                  value={store.paper_size}
                  onChange={(e) => store.setPaperSize(e.target.value as PaperSize)}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-normal text-neutral-900"
                >
                  <option value="letter">{tCommon("paperLetter")}</option>
                  <option value="a4">{tCommon("paperA4")}</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-800">
                {tCommon("weekStartLabel")}
                <select
                  value={store.week_start}
                  onChange={(e) => store.setWeekStart(e.target.value as WeekStart)}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-normal text-neutral-900"
                >
                  <option value="monday">{tCommon("weekStartMonday")}</option>
                  <option value="sunday">{tCommon("weekStartSunday")}</option>
                </select>
              </label>

              {/* 6 one-click 2-tone structural presets */}
              <div className="md:col-span-2">
                <span className="block text-sm font-semibold text-neutral-800">
                  {t("themePresetsLabel")}
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${selected
                            ? "border-emerald-900 bg-emerald-50/40 ring-2 ring-emerald-900/15"
                            : "border-neutral-200 hover:border-neutral-300"
                          }`}
                      >
                        <div className="flex shrink-0 overflow-hidden rounded-md border border-neutral-200">
                          <span
                            className="h-8 w-5"
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                          <span
                            className="h-8 w-5"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                        </div>
                        <span className="text-xs font-bold text-neutral-900">
                          {preset.name[locale]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2 optional custom color pickers with contrast preview */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-neutral-200 bg-[#faf9f5] p-4 sm:grid-cols-2 md:col-span-2">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-neutral-700">
                  {t("primaryColorLabel")}
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={store.primaryColor}
                      onChange={(e) => store.setPrimaryColor(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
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
                    <span className="text-[11px] font-normal text-neutral-500">
                      WCAG {primaryContrast}:1
                    </span>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-semibold text-neutral-700">
                  {t("accentColorLabel")}
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={store.accentColor}
                      onChange={(e) => store.setAccentColor(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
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
                    <span className="text-[11px] font-normal text-neutral-500">
                      WCAG {accentContrast}:1
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleNextStep}
                className="rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-950"
              >
                {t("next")} →
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: Areas & Goals CRUD + Short Label + Why + Curated Templates */}
        {step === 2 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Goal Form */}
            <section className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs lg:col-span-5">
              <h2 className="text-lg font-bold text-neutral-900">
                {goalForm.editingId ? t("editGoalTitle") : t("addGoalTitle")}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {t("goalsSubtitle")}
              </p>

              <form onSubmit={handleSubmitGoal} className="mt-4 space-y-4">
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  {t("goalAreaLabel")}
                  <select
                    value={goalForm.area}
                    onChange={(e) =>
                      setGoalForm((p) => ({
                        ...p,
                        area: e.target.value as LifeArea,
                      }))
                    }
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                  >
                    {LIFE_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {tAreas(area)}
                      </option>
                    ))}
                  </select>
                </label>

                <div
                  className="rounded-xl border border-neutral-200 bg-[#faf9f5] px-3.5 py-2.5 text-xs"
                  style={{
                    borderLeftWidth: 3,
                    borderLeftColor: theme.areas[goalForm.area].color,
                  }}
                >
                  <p className="font-semibold text-neutral-800">
                    {tAreaGuides(`${goalForm.area}.tip`)}
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-600">
                    {tAreaGuides(`${goalForm.area}.examples`)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-800">
                    {t("areaGuideLimitTip")}
                  </p>
                </div>

                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  {t("goalKindLabel")}
                  <select
                    value={goalForm.kind}
                    onChange={(e) =>
                      setGoalForm((p) => ({
                        ...p,
                        kind: e.target.value as GoalKind,
                      }))
                    }
                    className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                  >
                    <option value="milestone">{tKinds("milestone")}</option>
                    <option value="phase">{tKinds("phase")}</option>
                    <option value="habit">{tKinds("habit")}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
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
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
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
                    placeholder={
                      suggestShortLabel(goalForm.title, 20) || "Carrera 10K"
                    }
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                  />
                  <span className="text-[11px] font-normal text-neutral-500">
                    {t("shortLabelHint")} ({goalForm.short_label.length}/20)
                  </span>
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  {t("whyField")}
                  <textarea
                    rows={2}
                    maxLength={160}
                    value={goalForm.why}
                    onChange={(e) =>
                      setGoalForm((p) => ({ ...p, why: e.target.value }))
                    }
                    placeholder={t("whyPlaceholder")}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                  />
                </label>

                {(goalForm.kind === "milestone" || goalForm.kind === "phase") && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                      {t("startDateLabel")}
                      <input
                        type="date"
                        min="2027-01-01"
                        max="2027-12-31"
                        value={goalForm.start_date}
                        onChange={(e) =>
                          setGoalForm((p) => ({
                            ...p,
                            start_date: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                      />
                    </label>

                    {goalForm.kind === "phase" && (
                      <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                        {t("endDateLabel")}
                        <input
                          type="date"
                          min="2027-01-01"
                          max="2027-12-31"
                          value={goalForm.end_date}
                          onChange={(e) =>
                            setGoalForm((p) => ({
                              ...p,
                              end_date: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                        />
                      </label>
                    )}
                  </div>
                )}

                {goalForm.kind === "habit" && (
                  <div className="space-y-3">
                    <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                      {t("frequencyLabel")}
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
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                      >
                        <option value="weekly">{t("freqWeekly")}</option>
                        <option value="daily">{t("freqDaily")}</option>
                        <option value="monthly">{t("freqMonthly")}</option>
                      </select>
                    </label>

                    {goalForm.frequency === "weekly" && (
                      <div>
                        <span className="text-xs font-semibold text-neutral-700">
                          {t("daysOfWeekLabel")}
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {weekdayOrder.map((dow) => {
                            const active = goalForm.daysOfWeek.includes(dow);
                            return (
                              <button
                                key={dow}
                                type="button"
                                onClick={() => handleToggleDay(dow)}
                                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${active
                                    ? "border-emerald-900 bg-emerald-900 text-white"
                                    : "border-neutral-300 bg-white text-neutral-700"
                                  }`}
                              >
                                {tWeekdays(String(dow))}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {goalForm.frequency === "monthly" && (
                      <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                        {t("dayOfMonthLabel")}
                        <input
                          type="number"
                          min={1}
                          max={31}
                          value={goalForm.dayOfMonth}
                          onChange={(e) =>
                            setGoalForm((p) => ({
                              ...p,
                              dayOfMonth: Number(e.target.value) || 1,
                            }))
                          }
                          className="w-28 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal"
                        />
                      </label>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-950"
                  >
                    {goalForm.editingId ? t("saveGoal") : t("addGoal")}
                  </button>
                  {goalForm.editingId && (
                    <button
                      type="button"
                      onClick={() => setGoalForm(DEFAULT_GOAL_FORM)}
                      className="rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700"
                    >
                      {t("cancelEdit")}
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Right column: AI Assistant + Life Balance + List + Templates */}
            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-emerald-900/15 bg-gradient-to-r from-emerald-50 to-white p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wide text-emerald-950">
                    {t("aiPromptLabel")}
                  </label>
                  <span className="rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-950">
                    {isPt ? "IA + Livro Extra" : "IA + Libro Extra"}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    maxLength={500}
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={t("aiPromptPlaceholder")}
                    className="flex-1 rounded-lg border border-emerald-300/80 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:border-emerald-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={aiParseLoading || aiInput.trim().length < 3}
                    onClick={() => void handleAiParseGoals()}
                    className="shrink-0 rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-950 disabled:opacity-50"
                  >
                    {aiParseLoading ? t("aiOrganizing") : t("aiOrganizeBtn")}
                  </button>
                </div>
                {aiParseNotice && (
                  <p
                    className={`mt-2 text-xs font-medium ${aiParseNotice.kind === "ok"
                        ? "text-emerald-900"
                        : "text-amber-800"
                      }`}
                  >
                    {aiParseNotice.text}
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-neutral-900">
                    {t("goalsTitle")}
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                    {t("goalCount", { count: store.goals.length })}
                  </span>
                </div>

                {/* Balance strip across 6 life areas */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {LIFE_AREAS.map((area) => {
                    const count = goalsByArea[area];
                    const color = theme.areas[area].color;
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setGoalForm((p) => ({ ...p, area }))}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${count > 0
                            ? "border-emerald-800/25 bg-emerald-50/70 text-neutral-900"
                            : "border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300"
                          }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span>{tAreas(area)}</span>
                        <span className="rounded bg-white/90 px-1 text-[10px] font-bold text-neutral-700">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {store.goals.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-neutral-300 bg-[#faf9f5] p-5 text-center">
                    <p className="text-sm text-neutral-600">{t("emptyGoals")}</p>
                    <button
                      type="button"
                      onClick={handleLoadStarterPack}
                      className="mt-3 rounded-lg border border-emerald-800 bg-white px-4 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50"
                    >
                      {isPt
                        ? "Carregar 3 metas base para testar"
                        : "Cargar 3 metas base para probar"}
                    </button>
                  </div>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {store.goals.map((goal) => {
                      const visual = theme.areas[goal.area];
                      return (
                        <li
                          key={goal.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3.5"
                          style={{
                            borderLeftWidth: 4,
                            borderLeftColor: visual.color,
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className="font-bold"
                                style={{ color: visual.color }}
                              >
                                {tAreas(goal.area)}
                              </span>
                              <span className="text-neutral-400">·</span>
                              <span className="text-neutral-500">
                                {tKinds(goal.kind)}
                              </span>
                              {goal.rule_config?.short_label && (
                                <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600">
                                  {goal.rule_config.short_label}
                                </span>
                              )}
                              {goal.rule_config?.ai_plan && (
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                                  IA ✓
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-sm font-semibold text-neutral-900">
                              {goal.title}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditGoal(goal)}
                              className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                            >
                              {t("editGoal")}
                            </button>
                            <button
                              type="button"
                              onClick={() => store.removeGoal(goal.id)}
                              className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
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

              {/* Curated templates */}
              <section className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
                <h2 className="text-base font-bold text-neutral-900">
                  {t("templatesTitle")}
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  {t("templatesSubtitle")}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {CURATED_GOAL_TEMPLATES.map((tpl) => {
                    const visual = theme.areas[tpl.area];
                    const title = tpl.title[locale];
                    const alreadyAdded = store.goals.some(
                      (g) => g.title === title && g.area === tpl.area
                    );
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddTemplate(tpl)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${alreadyAdded
                            ? "cursor-default border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-700"
                          }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: visual.color }}
                        />
                        <span>{title}</span>
                        {alreadyAdded && <span className="font-bold">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </section>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  ← {t("prev")}
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="rounded-xl bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-950"
                >
                  {t("next")} →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Book Extra Banner + Action Controls + Monthly Quotes + Live PDF Preview */}
        {step === 3 && (
          <div className="space-y-6">
            {/* Editorial Book Extra Card */}
            <section className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-emerald-900/15 bg-white p-5 shadow-xs md:grid-cols-12">
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-[#f6f3ec] md:col-span-4">
                <img
                  src="/images/book-goals-2027.jpg"
                  alt={
                    isPt
                      ? "Livro de metas personalizado 2027 com recomendações"
                      : "Libro de metas personalizado 2027 con recomendaciones"
                  }
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="space-y-2.5 md:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    {isPt ? "Extra incluído" : "Extra incluido"}
                  </span>
                  <span className="text-xs font-medium text-neutral-500">
                    {isPt
                      ? `${goalsWithAiPlan}/${store.goals.length} metas com plano e recomendações`
                      : `${goalsWithAiPlan}/${store.goals.length} metas con plan y recomendaciones`}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-neutral-950 sm:text-xl">
                  {isPt
                    ? "Seu Calendário 2027 + Livro de Metas Personalizado"
                    : "Tu Calendario 2027 + Libro de Metas Personalizado"}
                </h2>
                <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {isPt
                    ? "Revise as duas abas na prévia abaixo. Gere o plano com IA para enriquecer o livro com táticas, primeiros passos e plano B antes de abrir o checkout."
                    : "Revisa ambas pestañas en la vista previa. Genera el plan con IA para enriquecer el libro con tácticas, primeros pasos y plan B antes de ir al checkout."}
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-6">
                <label className="flex flex-col gap-1 text-xs font-semibold text-neutral-700">
                  {t("emailLabel")}
                  <input
                    type="email"
                    value={store.email}
                    onChange={(e) => store.setEmail(e.target.value)}
                    placeholder={t("emailPlaceholder")}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal text-neutral-900"
                  />
                  <span className="text-xs font-normal text-neutral-500">
                    {t("emailHint")}
                  </span>
                </label>

                {store.calendarId && (
                  <p className="text-xs text-neutral-500">
                    {t("draftSavedId")}:{" "}
                    <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px]">
                      {store.calendarId}
                    </code>
                  </p>
                )}

                {saveMessage && (
                  <p
                    className={`text-xs font-medium ${saveState === "error" ? "text-red-700" : "text-emerald-800"
                      }`}
                  >
                    {saveMessage}
                  </p>
                )}

                {checkoutMessage && (
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
                    {checkoutMessage}
                  </p>
                )}
              </div>

              <div className="flex flex-col justify-center gap-2.5 lg:col-span-6 lg:items-end">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleAiActionPlan()}
                    disabled={aiPlanLoading || store.goals.length === 0}
                    className="rounded-xl border border-emerald-700 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-50"
                  >
                    {aiPlanLoading
                      ? t("aiActionPlanLoading")
                      : t("aiActionPlanBtn")}
                  </button>

                  <button
                    type="button"
                    onClick={() => void persistToServer()}
                    disabled={saveState === "saving"}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-60"
                  >
                    {saveState === "saving" ? t("saving") : t("saveDraft")}
                  </button>

                  {!store.isPremium && (
                    <button
                      type="button"
                      onClick={() => void handleUnlockCheckout()}
                      disabled={openingCheckout}
                      className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-950 disabled:opacity-60"
                    >
                      {openingCheckout ? t("openingCheckout") : t("unlockCta")}
                    </button>
                  )}
                </div>

                {aiPlanNotice && (
                  <p
                    className={`text-xs font-medium ${aiPlanNotice.kind === "ok"
                        ? "text-emerald-800"
                        : "text-amber-800"
                      }`}
                  >
                    {aiPlanNotice.text}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-neutral-500 underline hover:text-neutral-800"
                >
                  ← {t("prev")}
                </button>
              </div>
            </section>

            {/* Optional collapsible accordion for the 12 monthly motivational phrases */}
            <section className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setQuotesOpen((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-bold text-neutral-900 hover:bg-neutral-50"
              >
                <span>{t("monthlyQuotesTitle")}</span>
                <span className="text-xs font-semibold text-neutral-500">
                  {quotesOpen ? "−" : "+"}
                </span>
              </button>

              {quotesOpen && (
                <div className="border-t border-neutral-200 p-5">
                  <p className="mb-4 text-xs text-neutral-500">
                    {t("monthlyQuotesSubtitle")}
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => {
                      const key = getMonthKey(m);
                      const val =
                        store.monthlyQuotes[key] ??
                        getDefaultMonthlyQuote(locale, m);
                      return (
                        <div key={key} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-neutral-700">
                              {tMonths(String(m))}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRotateMonthQuote(m)}
                              className="text-[11px] font-semibold text-emerald-800 hover:underline"
                            >
                              {t("changePhrase")}
                            </button>
                          </div>
                          <input
                            type="text"
                            maxLength={90}
                            value={val}
                            onChange={(e) =>
                              store.setMonthlyQuote(key, e.target.value)
                            }
                            className="rounded-md border border-neutral-300 px-2.5 py-1.5 text-xs text-neutral-900"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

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
        )}
      </main>
    </div>
  );
}