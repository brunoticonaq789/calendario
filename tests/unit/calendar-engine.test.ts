import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  buildYearCalendar,
  CALENDAR_YEAR,
  getDayOfWeek,
  isLeapYear,
  MAX_CELL_LABELS,
  type CalendarGoalInput,
} from "@/core/calendar-engine";

describe("calendar-engine 2027", () => {
  it("treats 2027 as a non-leap year with 365 days starting on Friday", () => {
    expect(isLeapYear(CALENDAR_YEAR)).toBe(false);
    expect(getDayOfWeek("2027-01-01")).toBe(5); // Friday

    const year = buildYearCalendar(CALENDAR_YEAR, "monday");
    expect(year.totalDays).toBe(365);
    expect(year.months).toHaveLength(12);
    expect(year.firstDayOfYear).toBe(5);
  });

  it("renders February 2027 starting Monday with 28 days and exactly 4 rows in Lun-Dom", () => {
    const feb = buildMonthGrid(2027, 2, "monday");

    expect(feb.firstDayOfWeek).toBe(1); // Monday
    expect(feb.daysInMonth).toBe(28);
    expect(feb.leadingEmptyCells).toBe(0);
    expect(feb.trailingEmptyCells).toBe(0);
    expect(feb.rowCount).toBe(4);
    expect(feb.weeks).toHaveLength(4);

    // Every single cell in the 4x7 grid belongs to February 2027
    expect(feb.weeks[0]?.[0]?.date).toBe("2027-02-01");
    expect(feb.weeks[3]?.[6]?.date).toBe("2027-02-28");
    const allCells = feb.weeks.flat();
    expect(allCells.every((cell) => cell !== null)).toBe(true);
  });

  it("renders May 2027 starting Saturday with 31 days and 6 rows in Lun-Dom", () => {
    const may = buildMonthGrid(2027, 5, "monday");

    expect(may.firstDayOfWeek).toBe(6); // Saturday
    expect(may.daysInMonth).toBe(31);
    expect(may.leadingEmptyCells).toBe(5); // Mon..Fri empty
    expect(may.trailingEmptyCells).toBe(6); // Tue..Sun empty in week 6
    expect(may.rowCount).toBe(6);
    expect(may.weeks).toHaveLength(6);

    expect(may.weeks[0]?.[5]?.date).toBe("2027-05-01");
    expect(may.weeks[5]?.[0]?.date).toBe("2027-05-31");
  });

  it("supports Sunday-first week layout (pt-BR default)", () => {
    const febSun = buildMonthGrid(2027, 2, "sunday");
    expect(febSun.weekdayOrder[0]).toBe(0); // Sunday first
    expect(febSun.leadingEmptyCells).toBe(1); // Sunday empty before Monday Feb 1
    expect(febSun.rowCount).toBe(5);
  });

  it("enforces max 2 visible labels per cell and reports +N overflow to the legend", () => {
    const goals: CalendarGoalInput[] = [
      {
        id: "g-1",
        area: "health",
        title: "Chequeo médico anual",
        kind: "milestone",
        start_date: "2027-02-10",
      },
      {
        id: "g-2",
        area: "career",
        title: "Lanzar versión 1.0",
        kind: "milestone",
        start_date: "2027-02-10",
      },
      {
        id: "g-3",
        area: "finance",
        title: "Aporte fondo emergencia",
        kind: "phase",
        start_date: "2027-02-01",
        end_date: "2027-02-20",
      },
      {
        id: "g-4",
        area: "growth",
        title: "Leer 30 minutos",
        kind: "habit",
        rule_config: {
          frequency: "weekly",
          daysOfWeek: [3], // Wednesday (2027-02-10 is Wednesday)
        },
      },
    ];

    expect(getDayOfWeek("2027-02-10")).toBe(3);

    const feb = buildMonthGrid(2027, 2, "monday", goals);
    const feb10 = feb.weeks.flat().find((cell) => cell?.date === "2027-02-10");

    expect(feb10).toBeDefined();
    expect(feb10?.entries).toHaveLength(4);
    expect(feb10?.visibleLabels).toHaveLength(MAX_CELL_LABELS);
    expect(feb10?.overflowCount).toBe(2);

    // Milestones take priority over phase/habit in visible slots
    expect(feb10?.visibleLabels[0]?.goalId).toBe("g-1");
    expect(feb10?.visibleLabels[1]?.goalId).toBe("g-2");

    // Legend records the hidden entries for that day
    const legendEntry = feb.overflowLegend.find(
      (item) => item.date === "2027-02-10"
    );
    expect(legendEntry).toBeDefined();
    expect(legendEntry?.overflowCount).toBe(2);
    expect(legendEntry?.hiddenEntries.map((e) => e.goalId)).toEqual([
      "g-3",
      "g-4",
    ]);
  });
});
