import type {
  IsoDateString,
  LifeArea,
  WeekStart,
} from "@/models/schemas/common.schema";
import type { GoalKind, HabitRuleConfig } from "@/models/schemas/goal.schema";

export const CALENDAR_YEAR = 2027 as const;
export const MAX_CELL_LABELS = 2 as const;
export const DEFAULT_LABEL_MAX_LENGTH = 20 as const;

/**
 * Minimal pure goal input accepted by the calendar calculation engine.
 * Dates are strictly YYYY-MM-DD strings (never UTC Date objects).
 */
export interface CalendarGoalInput {
  readonly id: string;
  readonly area: LifeArea;
  readonly title: string;
  readonly kind: GoalKind;
  readonly start_date?: IsoDateString | null;
  readonly end_date?: IsoDateString | null;
  readonly rule_config?: HabitRuleConfig | null;
}

export interface CellGoalEntry {
  readonly goalId: string;
  readonly area: LifeArea;
  readonly kind: GoalKind;
  readonly title: string;
  readonly shortLabel: string;
}

export interface CellGoalDisplay {
  readonly allEntries: readonly CellGoalEntry[];
  readonly visibleLabels: readonly CellGoalEntry[];
  readonly overflowCount: number;
}

export interface DayCell {
  readonly date: IsoDateString;
  readonly year: number;
  readonly month: number; // 1..12
  readonly day: number; // 1..31
  readonly dayOfWeek: number; // 0=Sun..6=Sat
  readonly isCurrentMonth: true;
  readonly entries: readonly CellGoalEntry[];
  readonly visibleLabels: readonly CellGoalEntry[];
  readonly overflowCount: number;
}

export interface OverflowLegendItem {
  readonly date: IsoDateString;
  readonly day: number;
  readonly overflowCount: number;
  readonly hiddenEntries: readonly CellGoalEntry[];
}

export interface MonthGoalSummary {
  readonly goalId: string;
  readonly area: LifeArea;
  readonly kind: GoalKind;
  readonly title: string;
  readonly shortLabel: string;
  readonly start_date: IsoDateString | null;
  readonly end_date: IsoDateString | null;
  readonly rule_config: HabitRuleConfig | null;
}

export interface MonthGrid {
  readonly year: number;
  readonly month: number; // 1..12
  readonly weekStart: WeekStart;
  /** Day-of-week numbers (0=Sun..6=Sat) ordered according to weekStart */
  readonly weekdayOrder: readonly number[];
  readonly daysInMonth: number;
  /** Day of week (0=Sun..6=Sat) of the 1st day of the month */
  readonly firstDayOfWeek: number;
  readonly leadingEmptyCells: number;
  readonly trailingEmptyCells: number;
  readonly rowCount: number;
  readonly weeks: ReadonlyArray<ReadonlyArray<DayCell | null>>;
  readonly overflowLegend: readonly OverflowLegendItem[];
  readonly monthGoals: readonly MonthGoalSummary[];
}

export interface YearCalendar {
  readonly year: number;
  readonly weekStart: WeekStart;
  readonly months: readonly MonthGrid[];
  readonly totalDays: number;
  readonly firstDayOfYear: number; // 0=Sun..6=Sat (2027-01-01 = 5 = Friday)
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  if (month < 1 || month > 12 || !Number.isInteger(month)) {
    throw new RangeError(`Invalid month: ${month}. Expected integer 1..12.`);
  }
  const days = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return days[month - 1] as number;
}

export function formatIsoDate(
  year: number,
  month: number,
  day: number
): IsoDateString {
  const y = String(year).padStart(4, "0");
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(isoDate: string): {
  year: number;
  month: number;
  day: number;
} {
  const match = ISO_PATTERN.exec(isoDate);
  if (!match) {
    throw new RangeError(`Invalid ISO date string: "${isoDate}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) {
    throw new RangeError(`Invalid month in ISO date: "${isoDate}"`);
  }
  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    throw new RangeError(`Invalid day in ISO date: "${isoDate}"`);
  }
  return { year, month, day };
}

/**
 * Pure Gregorian to Julian Day Number conversion (zero Date/timezone usage).
 * Guarantees 100% deterministic day math across every OS/timezone.
 */
function toJulianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * Returns day of week for a pure YYYY-MM-DD string.
 * 0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday.
 */
export function getDayOfWeek(isoDate: string): number {
  const { year, month, day } = parseIsoDate(isoDate);
  const jdn = toJulianDayNumber(year, month, day);
  // JDN 0 was a Monday (1), so (jdn + 1) % 7 maps Monday->1, Sunday->0, Friday->5, Saturday->6.
  return (((jdn + 1) % 7) + 7) % 7;
}

/**
 * Difference in whole calendar days (b - a). Pure Gregorian math.
 */
export function diffIsoDays(a: string, b: string): number {
  const pa = parseIsoDate(a);
  const pb = parseIsoDate(b);
  return (
    toJulianDayNumber(pb.year, pb.month, pb.day) -
    toJulianDayNumber(pa.year, pa.month, pa.day)
  );
}

export function getWeekdayOrder(weekStart: WeekStart): readonly number[] {
  return weekStart === "monday"
    ? [1, 2, 3, 4, 5, 6, 0]
    : [0, 1, 2, 3, 4, 5, 6];
}

export function getColumnIndex(dayOfWeek: number, weekStart: WeekStart): number {
  return weekStart === "monday" ? (dayOfWeek + 6) % 7 : dayOfWeek;
}

const DANGLING_WORDS = new Set([
  "de",
  "del",
  "da",
  "do",
  "das",
  "dos",
  "en",
  "em",
  "el",
  "la",
  "los",
  "las",
  "un",
  "una",
  "y",
  "e",
  "o",
  "a",
  "al",
  "ao",
  "con",
  "com",
  "por",
  "para",
  "sin",
  "sem",
  "su",
  "seu",
  "sua",
  "mi",
  "meu",
  "minha",
  "di",
  "no",
  "na",
]);

/**
 * Generates a readable short label for calendar cells without ever cutting
 * mid-word or leaving dangling prepositions/articles at the end when avoidable.
 */
export function suggestShortLabel(
  title: string,
  maxLength: number = DEFAULT_LABEL_MAX_LENGTH
): string {
  const normalized = title.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return "";
  }
  if (normalized.length <= maxLength) {
    return normalized;
  }

  const words = normalized.split(" ");
  const kept: string[] = [];
  let length = 0;

  for (const word of words) {
    const nextLength = kept.length === 0 ? word.length : length + 1 + word.length;
    if (nextLength <= maxLength) {
      kept.push(word);
      length = nextLength;
    } else {
      break;
    }
  }

  // Fallback only if the very first single word itself exceeds maxLength.
  if (kept.length === 0) {
    return (words[0] as string).slice(0, Math.max(1, maxLength));
  }

  // Strip trailing dangling prepositions/articles when at least one main word remains.
  while (
    kept.length > 1 &&
    DANGLING_WORDS.has(
      (kept[kept.length - 1] as string)
        .toLowerCase()
        .replace(/[.,;:!?·-]+$/g, "")
    )
  ) {
    kept.pop();
  }

  return kept.join(" ");
}

export function getShortLabel(
  title: string,
  maxLength: number = DEFAULT_LABEL_MAX_LENGTH
): string {
  return suggestShortLabel(title, maxLength);
}

/**
 * Returns chronological punctual milestone goals for the A3 poster's "Key Milestones" block.
 */
export function getKeyMilestones(
  goals: readonly CalendarGoalInput[],
  limit: number = 10
): readonly CalendarGoalInput[] {
  return goals
    .filter((g) => g.kind === "milestone" && Boolean(g.start_date))
    .sort((a, b) => (a.start_date ?? "").localeCompare(b.start_date ?? ""))
    .slice(0, Math.max(0, limit));
}

export function doesGoalApplyToDate(
  goal: CalendarGoalInput,
  isoDate: IsoDateString
): boolean {
  const { year, month, day } = parseIsoDate(isoDate);
  const start = goal.start_date ?? null;
  const end = goal.end_date ?? null;

  if (goal.kind === "milestone") {
    return start !== null && start === isoDate;
  }

  if (goal.kind === "phase") {
    if (start !== null && isoDate < start) return false;
    if (end !== null && isoDate > end) return false;
    return start !== null || end !== null;
  }

  // habit
  if (start !== null && isoDate < start) return false;
  if (end !== null && isoDate > end) return false;

  const rule = goal.rule_config ?? null;
  if (!rule) {
    return true;
  }

  if (rule.frequency === "weekly") {
    const dow = getDayOfWeek(isoDate);
    if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
      return rule.daysOfWeek.includes(dow);
    }
    const anchor = start ?? formatIsoDate(year, 1, 1);
    return getDayOfWeek(anchor) === dow;
  }

  if (rule.frequency === "monthly") {
    const targetDay = rule.dayOfMonth ?? (start ? parseIsoDate(start).day : 1);
    const clampedTarget = Math.min(targetDay, getDaysInMonth(year, month));
    return day === clampedTarget;
  }

  // daily
  const interval = rule.intervalDays ?? 1;
  if (interval <= 1) {
    return true;
  }
  const anchor = start ?? formatIsoDate(year, 1, 1);
  const delta = diffIsoDays(anchor, isoDate);
  return delta >= 0 && delta % interval === 0;
}

const KIND_PRIORITY: Record<GoalKind, number> = {
  milestone: 0,
  phase: 1,
  habit: 2,
};

/**
 * Enforces the SPEC v1.0 cell overflow rule:
 * Maximum 2 short labels visible per cell + overflowCount (+N) pointing to legend.
 */
export function buildCellGoalDisplay(
  entries: readonly CellGoalEntry[],
  maxLabels: number = MAX_CELL_LABELS
): CellGoalDisplay {
  const limit = Math.max(0, maxLabels);
  const visibleLabels = entries.slice(0, limit);
  const overflowCount = Math.max(0, entries.length - limit);
  return {
    allEntries: entries,
    visibleLabels,
    overflowCount,
  };
}

export function buildMonthGrid(
  year: number,
  month: number,
  weekStart: WeekStart = "monday",
  goals: readonly CalendarGoalInput[] = []
): MonthGrid {
  const daysInMonth = getDaysInMonth(year, month);
  const firstIso = formatIsoDate(year, month, 1);
  const firstDayOfWeek = getDayOfWeek(firstIso);
  const leadingEmptyCells = getColumnIndex(firstDayOfWeek, weekStart);

  const flatCells: Array<DayCell | null> = [];
  for (let i = 0; i < leadingEmptyCells; i += 1) {
    flatCells.push(null);
  }

  const overflowLegend: OverflowLegendItem[] = [];
  const monthGoalsMap = new Map<string, MonthGoalSummary>();

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = formatIsoDate(year, month, day);
    const dayOfWeek = getDayOfWeek(date);

    const matchingGoals = goals
      .filter((goal) => doesGoalApplyToDate(goal, date))
      .sort((a, b) => KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind]);

    const matchingEntries: CellGoalEntry[] = matchingGoals.map((goal) => {
      const shortLabel =
        goal.rule_config?.short_label?.trim() ||
        suggestShortLabel(goal.title, DEFAULT_LABEL_MAX_LENGTH);

      if (!monthGoalsMap.has(goal.id)) {
        monthGoalsMap.set(goal.id, {
          goalId: goal.id,
          area: goal.area,
          kind: goal.kind,
          title: goal.title,
          shortLabel,
          start_date: goal.start_date ?? null,
          end_date: goal.end_date ?? null,
          rule_config: goal.rule_config ?? null,
        });
      }

      return {
        goalId: goal.id,
        area: goal.area,
        kind: goal.kind,
        title: goal.title,
        shortLabel,
      };
    });

    const display = buildCellGoalDisplay(matchingEntries, MAX_CELL_LABELS);

    if (display.overflowCount > 0) {
      overflowLegend.push({
        date,
        day,
        overflowCount: display.overflowCount,
        hiddenEntries: display.allEntries.slice(MAX_CELL_LABELS),
      });
    }

    flatCells.push({
      date,
      year,
      month,
      day,
      dayOfWeek,
      isCurrentMonth: true,
      entries: display.allEntries,
      visibleLabels: display.visibleLabels,
      overflowCount: display.overflowCount,
    });
  }

  const rowCount = Math.ceil(flatCells.length / 7);
  const totalSlots = rowCount * 7;
  const trailingEmptyCells = totalSlots - flatCells.length;
  for (let i = 0; i < trailingEmptyCells; i += 1) {
    flatCells.push(null);
  }

  const weeks: Array<Array<DayCell | null>> = [];
  for (let r = 0; r < rowCount; r += 1) {
    weeks.push(flatCells.slice(r * 7, (r + 1) * 7));
  }

  const monthGoals = Array.from(monthGoalsMap.values()).sort(
    (a, b) => KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind]
  );

  return {
    year,
    month,
    weekStart,
    weekdayOrder: getWeekdayOrder(weekStart),
    daysInMonth,
    firstDayOfWeek,
    leadingEmptyCells,
    trailingEmptyCells,
    rowCount,
    weeks,
    overflowLegend,
    monthGoals,
  };
}

export function buildYearCalendar(
  year: number = CALENDAR_YEAR,
  weekStart: WeekStart = "monday",
  goals: readonly CalendarGoalInput[] = []
): YearCalendar {
  const months: MonthGrid[] = [];
  let totalDays = 0;

  for (let month = 1; month <= 12; month += 1) {
    const grid = buildMonthGrid(year, month, weekStart, goals);
    months.push(grid);
    totalDays += grid.daysInMonth;
  }

  return {
    year,
    weekStart,
    months,
    totalDays,
    firstDayOfYear: getDayOfWeek(formatIsoDate(year, 1, 1)),
  };
}
