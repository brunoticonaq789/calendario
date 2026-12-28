import type { LifeArea } from "@/models/schemas/common.schema";
import type { Currency, GoalKind } from "@/models/schemas/goal.schema";

export interface GoalFormState {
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
    amount: string;
    currency: Currency;
    source?: "manual" | "template" | "ai";
    ai_approved?: boolean;
}

export const DEFAULT_GOAL_FORM: GoalFormState = {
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
    amount: "",
    currency: "BOB",
};

export function makeLocalId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}