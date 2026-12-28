"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import { getDefaultPaperSize, getDefaultWeekStart } from "@/core/paper-specs";
import { DEFAULT_PALETTE_ID } from "@/core/palettes";
import type {
  Locale,
  PaletteId,
  PaperSize,
  WeekStart,
} from "@/models/schemas/common.schema";

export const CALENDAR_STORAGE_KEY = "calendario-metas-2027-store";
export const PAYMENT_BROADCAST_CHANNEL = "calendario-2027-payment";

export type PaymentCheckStatus =
  | "idle"
  | "checking"
  | "confirmed"
  | "pending"
  | "error";

export interface CalendarStoreState {
  display_name: string;
  email: string;
  locale: Locale;
  paper_size: PaperSize;
  week_start: WeekStart;
  palette: PaletteId;
  primaryColor: string;
  accentColor: string;
  yearMotto: string;
  monthlyQuotes: Record<string, string>;
  goals: CalendarGoalInput[];
  calendarId: string | null;
  draftToken: string | null;
  isPremium: boolean;
  paymentCheckStatus: PaymentCheckStatus;

  setDisplayName: (name: string) => void;
  setEmail: (email: string) => void;
  setLocale: (locale: Locale, applyDefaults?: boolean) => void;
  setPaperSize: (size: PaperSize) => void;
  setWeekStart: (weekStart: WeekStart) => void;
  setPalette: (palette: PaletteId) => void;
  setPrimaryColor: (hex: string) => void;
  setAccentColor: (hex: string) => void;
  setThemePreset: (input: {
    paletteId: PaletteId;
    primaryColor: string;
    accentColor: string;
  }) => void;
  setYearMotto: (motto: string) => void;
  setMonthlyQuote: (monthKey: string, quote: string) => void;
  setGoals: (goals: CalendarGoalInput[]) => void;
  addGoal: (goal: CalendarGoalInput) => void;
  updateGoal: (id: string, patch: Partial<CalendarGoalInput>) => void;
  setGoalAiApproved: (id: string, approved: boolean) => void;
  approveAllAiGoals: () => void;
  removeGoal: (id: string) => void;
  setCalendarCredentials: (input: {
    calendarId: string;
    draftToken: string;
    isPremium?: boolean;
  }) => void;
  setIsPremium: (isPremium: boolean) => void;
  setPaymentCheckStatus: (status: PaymentCheckStatus) => void;
  resetDraft: (locale?: Locale) => void;
}

function getInitialState(locale: Locale = "es") {
  return {
    display_name: "",
    email: "",
    locale,
    paper_size: getDefaultPaperSize(locale),
    week_start: getDefaultWeekStart(locale),
    palette: DEFAULT_PALETTE_ID,
    primaryColor: "#065F46",
    accentColor: "#059669",
    yearMotto: "",
    monthlyQuotes: {} as Record<string, string>,
    goals: [] as CalendarGoalInput[],
    calendarId: null as string | null,
    draftToken: null as string | null,
    isPremium: false,
    paymentCheckStatus: "idle" as PaymentCheckStatus,
  };
}

export const useCalendarStore = create<CalendarStoreState>()(
  persist(
    (set) => ({
      ...getInitialState("es"),

      setDisplayName: (display_name) => set({ display_name }),
      setEmail: (email) => set({ email }),
      setLocale: (locale, applyDefaults = false) =>
        set((state) => ({
          locale,
          ...(applyDefaults
            ? {
              paper_size: getDefaultPaperSize(locale),
              week_start: getDefaultWeekStart(locale),
            }
            : {
              paper_size: state.paper_size,
              week_start: state.week_start,
            }),
        })),
      setPaperSize: (paper_size) => set({ paper_size }),
      setWeekStart: (week_start) => set({ week_start }),
      setPalette: (palette) => set({ palette }),
      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setAccentColor: (accentColor) => set({ accentColor }),
      setThemePreset: ({ paletteId, primaryColor, accentColor }) =>
        set({ palette: paletteId, primaryColor, accentColor }),
      setYearMotto: (yearMotto) => set({ yearMotto }),
      setMonthlyQuote: (monthKey, quote) =>
        set((state) => ({
          monthlyQuotes: { ...state.monthlyQuotes, [monthKey]: quote },
        })),
      setGoals: (goals) => set({ goals }),
      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, goal],
        })),
      updateGoal: (id, patch) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),
      setGoalAiApproved: (id, approved) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== id) return g;
            return {
              ...g,
              rule_config: {
                ...(g.rule_config ?? {}),
                source: g.rule_config?.source ?? "ai",
                ai_approved: approved,
              },
            };
          }),
        })),
      approveAllAiGoals: () =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.rule_config?.source !== "ai") return g;
            return {
              ...g,
              rule_config: {
                ...(g.rule_config ?? {}),
                ai_approved: true,
              },
            };
          }),
        })),
      removeGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),
      setCalendarCredentials: ({ calendarId, draftToken, isPremium }) =>
        set((state) => ({
          calendarId,
          draftToken,
          isPremium: isPremium ?? state.isPremium,
        })),
      setIsPremium: (isPremium) =>
        set({
          isPremium,
          paymentCheckStatus: isPremium ? "confirmed" : "idle",
        }),
      setPaymentCheckStatus: (paymentCheckStatus) =>
        set({ paymentCheckStatus }),
      resetDraft: (locale = "es") => set(getInitialState(locale)),
    }),
    {
      name: CALENDAR_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<CalendarStoreState>) ?? {};
        return {
          ...currentState,
          ...persisted,
          monthlyQuotes: persisted.monthlyQuotes ?? currentState.monthlyQuotes,
          goals: Array.isArray(persisted.goals)
            ? persisted.goals
            : currentState.goals,
          paymentCheckStatus: persisted.isPremium ? "confirmed" : "idle",
        };
      },
    }
  )
);