import React from "react";
import { Circle, Page, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import {
  buildYearCalendar,
  CALENDAR_YEAR,
  getKeyMilestones,
  suggestShortLabel,
  type CalendarGoalInput,
  type MonthGrid,
} from "@/core/calendar-engine";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { resolveTheme, type ResolvedTheme } from "@/core/palettes";
import { getDefaultYearMotto } from "@/core/quotes";
import {
  LIFE_AREAS,
  type PaletteId,
  type WeekStart,
} from "@/models/schemas/common.schema";
import { PDF_FONT_FAMILY } from "./fonts";
import type { PdfCopy } from "./pdf-copy";
import { AreaShapeIcon, VectorQrCode } from "./shapes";
import { WatermarkOverlay } from "./Watermark";

export interface AnnualPosterProps {
  displayName: string;
  weekStart: WeekStart;
  paletteId: PaletteId;
  primaryColor?: string;
  accentColor?: string;
  yearMotto?: string;
  goals: readonly CalendarGoalInput[];
  qrUrl: string;
  copy: PdfCopy;
  isWatermark?: boolean;
}

const POSTER_SPEC = getPaperSpec("a3", "portrait"); // 297 × 420 mm exact
const M = POSTER_SPEC.safeMarginPt; // >= 12 mm (34.0158 pt)
const INNER_W = POSTER_SPEC.printablePt.width;
const INNER_H = POSTER_SPEC.printablePt.height;

const HEADER_H = mmToPt(38);
const HEADER_GAP = mmToPt(3.5);
const GUIDE_H = mmToPt(11);
const GUIDE_GAP = mmToPt(3.5);
const FOOTER_H = mmToPt(50);
const FOOTER_GAP = mmToPt(4.5);
const GRID_H =
  INNER_H - HEADER_H - HEADER_GAP - GUIDE_H - GUIDE_GAP - FOOTER_H - FOOTER_GAP;
const Q_RAIL_W = mmToPt(11.5);
const Q_RAIL_GAP = mmToPt(3.2);
const MONTHS_AREA_W = INNER_W - Q_RAIL_W - Q_RAIL_GAP;
const ROW_GAP = mmToPt(3.8);
const COL_GAP = mmToPt(4);
const Q_ROW_H = (GRID_H - ROW_GAP * 3) / 4;
const CARD_W = (MONTHS_AREA_W - COL_GAP * 2) / 3;

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
    position: "relative",
  },
  inner: {
    marginTop: M,
    marginRight: M,
    marginBottom: M,
    marginLeft: M,
    width: INNER_W,
    height: INNER_H,
    display: "flex",
    flexDirection: "column",
  },
  header: {
    height: HEADER_H,
    borderRadius: 4,
    paddingHorizontal: mmToPt(8),
    paddingVertical: mmToPt(4.5),
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  headerAccentStrip: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: mmToPt(2.4),
  },
  headerLeft: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: mmToPt(4),
  },
  headerYear: {
    fontSize: 50,
    fontWeight: 700,
    letterSpacing: -1.5,
    lineHeight: 1,
    marginRight: mmToPt(6.5),
  },
  headerDivider: {
    width: 1.5,
    height: mmToPt(20),
    marginRight: mmToPt(6.5),
  },
  headerMeta: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    flex: 1,
  },
  headerKicker: {
    fontSize: 8.2,
    fontWeight: 700,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  headerName: {
    fontSize: 18,
    fontWeight: 700,
    lineHeight: 1.15,
    marginBottom: 3,
  },
  headerMotto: {
    fontSize: 8.6,
    fontWeight: 400,
    lineHeight: 1.25,
  },
  headerRightBadge: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
    alignItems: "flex-end",
  },
  headerBadgeTop: {
    fontSize: 7,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  headerBadgeBottom: {
    fontSize: 9.5,
    fontWeight: 700,
    marginTop: 2,
  },
  guideStrip: {
    marginTop: HEADER_GAP,
    height: GUIDE_H,
    borderWidth: 0.75,
    borderRadius: 3,
    paddingHorizontal: mmToPt(5),
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  guideLabel: {
    fontSize: 7.4,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  guideExamples: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: mmToPt(7),
  },
  guideItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  guideItemTitle: {
    fontSize: 7.2,
    fontWeight: 700,
  },
  guideItemDesc: {
    fontSize: 6.5,
  },
  gridContainer: {
    marginTop: GUIDE_GAP,
    height: GRID_H,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  quarterRow: {
    height: Q_ROW_H,
    display: "flex",
    flexDirection: "row",
    alignItems: "stretch",
  },
  quarterTab: {
    width: Q_RAIL_W,
    marginRight: Q_RAIL_GAP,
    borderRadius: 3,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  quarterTabCode: {
    fontSize: 12.5,
    fontWeight: 700,
    letterSpacing: 0.4,
  },
  quarterTabRange: {
    fontSize: 5.4,
    fontWeight: 700,
    letterSpacing: 0.3,
    marginTop: 4,
    textAlign: "center",
  },
  cardsRow: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  monthCard: {
    width: CARD_W,
    height: Q_ROW_H,
    borderWidth: 0.75,
    borderRadius: 3,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  monthCardHeader: {
    height: mmToPt(7.2),
    paddingHorizontal: 6.5,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.6,
  },
  monthTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  monthNum: {
    fontSize: 7.2,
    fontWeight: 700,
  },
  weekdayRow: {
    height: mmToPt(4.8),
    display: "flex",
    flexDirection: "row",
    borderBottomWidth: 0.5,
  },
  weekdayCell: {
    width: "14.2857%",
    justifyContent: "center",
    alignItems: "center",
  },
  weekdayText: {
    fontSize: 5.9,
    fontWeight: 700,
    textTransform: "uppercase",
  },
  monthBody: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  weekRow: {
    display: "flex",
    flexDirection: "row",
  },
  dayCell: {
    width: "14.2857%",
    paddingTop: 1.8,
    paddingHorizontal: 2.2,
    paddingBottom: 1.5,
    borderRightWidth: 0.35,
    borderBottomWidth: 0.35,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  dayNumRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dayNum: {
    fontSize: 6.3,
    fontWeight: 700,
  },
  overflowDotText: {
    fontSize: 4.6,
    fontWeight: 700,
  },
  dotsRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 1.4,
    marginTop: 0.8,
  },
  footer: {
    marginTop: FOOTER_GAP,
    height: FOOTER_H,
    borderWidth: 0.85,
    borderRadius: 4,
    paddingHorizontal: mmToPt(4.8),
    paddingVertical: mmToPt(3.5),
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
  },
  legendSection: {
    flex: 1.55,
    paddingRight: mmToPt(4),
    display: "flex",
    flexDirection: "column",
  },
  panelTitle: {
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.9,
    marginBottom: 4.5,
  },
  legendTwoCol: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
  },
  legendAreaCard: {
    width: "50%",
    paddingRight: 6,
    marginBottom: 5.5,
    display: "flex",
    flexDirection: "column",
  },
  legendAreaHeader: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  legendLabel: {
    fontSize: 7.4,
    fontWeight: 700,
    marginLeft: 4,
  },
  legendAreaGoals: {
    fontSize: 5.6,
    marginLeft: 11,
    marginTop: 1.2,
    lineHeight: 1.25,
  },
  milestonesSection: {
    flex: 1.05,
    borderLeftWidth: 0.75,
    paddingHorizontal: mmToPt(4),
    display: "flex",
    flexDirection: "column",
  },
  milestoneList: {
    display: "flex",
    flexDirection: "column",
    gap: 2.3,
  },
  milestoneItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  milestoneDate: {
    fontSize: 5.7,
    fontWeight: 700,
    width: 31,
  },
  milestoneTitle: {
    fontSize: 5.8,
    marginLeft: 3.5,
    flex: 1,
  },
  qrBox: {
    width: mmToPt(38),
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 0.75,
    paddingLeft: mmToPt(3.5),
  },
  qrFrame: {
    padding: 2,
    borderWidth: 0.6,
    borderRadius: 2,
  },
  qrTitle: {
    fontSize: 6.2,
    fontWeight: 700,
    textAlign: "center",
    marginTop: 3.5,
  },
  qrNote: {
    fontSize: 5,
    textAlign: "center",
    lineHeight: 1.25,
    marginTop: 1.5,
  },
});

function PosterMonthCard({
  month,
  theme,
  copy,
}: {
  month: MonthGrid;
  theme: ResolvedTheme;
  copy: PdfCopy;
}) {
  const rowPct = `${(100 / month.rowCount).toFixed(4)}%`;
  const monthLabel = copy.months[String(month.month)] ?? String(month.month);
  const monthNumber = String(month.month).padStart(2, "0");

  return (
    <View
      style={[
        styles.monthCard,
        {
          borderColor: theme.gridLine,
          backgroundColor: theme.paperBg,
        },
      ]}
    >
      <View
        style={[
          styles.monthCardHeader,
          {
            backgroundColor: theme.subtleBg,
            borderBottomColor: theme.gridLine,
          },
        ]}
      >
        <Text style={[styles.monthTitle, { color: theme.headerBg }]}>
          {monthLabel}
        </Text>
        <Text style={[styles.monthNum, { color: theme.accent }]}>
          {monthNumber}
        </Text>
      </View>

      <View
        style={[
          styles.weekdayRow,
          {
            borderBottomColor: theme.gridLine,
            backgroundColor: theme.paperBg,
          },
        ]}
      >
        {month.weekdayOrder.map((dow) => {
          const isWeekend = dow === 0 || dow === 6;
          return (
            <View key={dow} style={styles.weekdayCell}>
              <Text
                style={[
                  styles.weekdayText,
                  { color: isWeekend ? theme.accent : theme.mutedInk },
                ]}
              >
                {copy.weekdaysMin[String(dow)]}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.monthBody}>
        {month.weeks.map((week, rowIdx) => (
          <View key={rowIdx} style={[styles.weekRow, { height: rowPct }]}>
            {week.map((cell, colIdx) => {
              const isLastCol = colIdx === 6;
              const isLastRow = rowIdx === month.rowCount - 1;

              if (!cell) {
                return (
                  <View
                    key={`empty-${rowIdx}-${colIdx}`}
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: "#FAFBFB",
                        borderRightColor: theme.gridLine,
                        borderBottomColor: theme.gridLine,
                        borderRightWidth: isLastCol ? 0 : 0.35,
                        borderBottomWidth: isLastRow ? 0 : 0.35,
                      },
                    ]}
                  />
                );
              }

              const hasMilestone = cell.entries.some(
                (e) => e.kind === "milestone"
              );
              const firstPhase = cell.entries.find((e) => e.kind === "phase");
              const cellBg = firstPhase
                ? theme.areas[firstPhase.area].tintBg
                : theme.paperBg;

              const uniqueAreas = Array.from(
                new Set(cell.entries.map((entry) => entry.area))
              );
              const shownAreas = uniqueAreas.slice(0, 3);
              const extraAreas = Math.max(0, uniqueAreas.length - 3);
              const isWeekend = cell.dayOfWeek === 0 || cell.dayOfWeek === 6;

              return (
                <View
                  key={cell.date}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: cellBg,
                      borderRightColor: theme.gridLine,
                      borderBottomColor: theme.gridLine,
                      borderRightWidth: isLastCol ? 0 : 0.35,
                      borderBottomWidth: isLastRow ? 0 : 0.35,
                    },
                  ]}
                >
                  <View style={styles.dayNumRow}>
                    <Text
                      style={[
                        styles.dayNum,
                        {
                          color: hasMilestone
                            ? theme.headerBg
                            : isWeekend
                              ? theme.mutedInk
                              : theme.ink,
                        },
                      ]}
                    >
                      {cell.day}
                    </Text>
                    {extraAreas > 0 ? (
                      <Text
                        style={[
                          styles.overflowDotText,
                          { color: theme.accent },
                        ]}
                      >
                        +{extraAreas}
                      </Text>
                    ) : null}
                  </View>

                  {shownAreas.length > 0 ? (
                    <View style={styles.dotsRow}>
                      {shownAreas.map((area) => {
                        const visual = theme.areas[area];
                        return (
                          <AreaShapeIcon
                            key={area}
                            shape={visual.shape}
                            color={visual.color}
                            size={4.8}
                          />
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function formatMilestoneDate(isoDate: string, copy: PdfCopy): string {
  const parts = isoDate.split("-");
  const monthNum = String(Number(parts[1]));
  const day = parts[2] ?? "01";
  const shortMonth = copy.monthsShort[monthNum] ?? monthNum;
  return `${day} ${shortMonth}`;
}

export function AnnualPoster({
  displayName,
  weekStart,
  paletteId,
  primaryColor,
  accentColor,
  yearMotto,
  goals,
  qrUrl,
  copy,
  isWatermark = false,
}: AnnualPosterProps) {
  const theme = resolveTheme(paletteId, {
    primary_color: primaryColor,
    accent_color: accentColor,
  });
  const yearCalendar = buildYearCalendar(CALENDAR_YEAR, weekStart, goals);
  const keyMilestones = getKeyMilestones(goals, 8);
  const effectiveMotto = yearMotto?.trim() || getDefaultYearMotto(copy.locale);

  const quarters = [
    { key: "Q1", label: copy.quarters.q1, months: yearCalendar.months.slice(0, 3) },
    { key: "Q2", label: copy.quarters.q2, months: yearCalendar.months.slice(3, 6) },
    { key: "Q3", label: copy.quarters.q3, months: yearCalendar.months.slice(6, 9) },
    { key: "Q4", label: copy.quarters.q4, months: yearCalendar.months.slice(9, 12) },
  ];

  const safeName = displayName.trim() || copy.brand;
  const isEs = copy.locale === "es";

  return (
    <Page
      size={{ width: POSTER_SPEC.widthPt, height: POSTER_SPEC.heightPt }}
      style={[styles.page, { backgroundColor: theme.paperBg }]}
    >
      <View style={styles.inner}>
        {/* Editorial solid 2-tone header block */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.headerYear, { color: theme.headerInk }]}>
              {copy.year}
            </Text>
            <View
              style={[
                styles.headerDivider,
                { backgroundColor: theme.headerMuted },
              ]}
            />
            <View style={styles.headerMeta}>
              <Text style={[styles.headerKicker, { color: theme.headerMuted }]}>
                {copy.brand}
              </Text>
              <Text style={[styles.headerName, { color: theme.headerInk }]}>
                {safeName}
              </Text>
              <Text style={[styles.headerMotto, { color: theme.headerMuted }]}>
                “{effectiveMotto}”
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.headerRightBadge,
              { borderColor: theme.headerMuted },
            ]}
          >
            <Text style={[styles.headerBadgeTop, { color: theme.headerMuted }]}>
              A3 · 297 × 420 mm
            </Text>
            <Text style={[styles.headerBadgeBottom, { color: theme.headerInk }]}>
              365 {isEs ? "días" : "dias"}
            </Text>
          </View>

          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: theme.accent },
            ]}
          />
        </View>

        {/* Mini guide: "Cómo leer tu año" with 3 real SVG examples */}
        <View
          style={[
            styles.guideStrip,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.subtleBg,
            },
          ]}
        >
          <Text style={[styles.guideLabel, { color: theme.headerBg }]}>
            {isEs ? "Cómo leer tu año" : "Como ler seu ano"}
          </Text>

          <View style={styles.guideExamples}>
            {/* Hito */}
            <View style={styles.guideItem}>
              <Svg width={22} height={14} viewBox="0 0 22 14">
                <Rect
                  x={1}
                  y={1}
                  width={20}
                  height={12}
                  rx={2}
                  fill="#FFFFFF"
                  stroke={theme.gridLine}
                  strokeWidth={1}
                />
                <Circle cx={11} cy={7} r={3.5} fill={theme.headerBg} />
              </Svg>
              <View>
                <Text style={[styles.guideItemTitle, { color: theme.ink }]}>
                  {copy.kinds.milestone}
                </Text>
                <Text style={[styles.guideItemDesc, { color: theme.mutedInk }]}>
                  {isEs ? "fecha puntual" : "data pontual"}
                </Text>
              </View>
            </View>

            {/* Hábito */}
            <View style={styles.guideItem}>
              <Svg width={30} height={14} viewBox="0 0 30 14">
                <Rect
                  x={1}
                  y={1}
                  width={28}
                  height={12}
                  rx={2}
                  fill="#FFFFFF"
                  stroke={theme.gridLine}
                  strokeWidth={1}
                />
                <Circle cx={7} cy={7} r={2.3} fill={theme.accent} />
                <Circle cx={15} cy={7} r={2.3} fill={theme.accent} />
                <Circle cx={23} cy={7} r={2.3} fill={theme.accent} />
              </Svg>
              <View>
                <Text style={[styles.guideItemTitle, { color: theme.ink }]}>
                  {copy.kinds.habit}
                </Text>
                <Text style={[styles.guideItemDesc, { color: theme.mutedInk }]}>
                  {isEs ? "puntos repetidos" : "pontos repetidos"}
                </Text>
              </View>
            </View>

            {/* Fase */}
            <View style={styles.guideItem}>
              <Svg width={34} height={14} viewBox="0 0 34 14">
                <Rect
                  x={1}
                  y={1}
                  width={32}
                  height={12}
                  rx={2}
                  fill="#FFFFFF"
                  stroke={theme.gridLine}
                  strokeWidth={1}
                />
                <Rect
                  x={3}
                  y={3.5}
                  width={28}
                  height={7}
                  rx={1.5}
                  fill={theme.accentTint}
                  stroke={theme.accent}
                  strokeWidth={0.8}
                />
              </Svg>
              <View>
                <Text style={[styles.guideItemTitle, { color: theme.ink }]}>
                  {copy.kinds.phase}
                </Text>
                <Text style={[styles.guideItemDesc, { color: theme.mutedInk }]}>
                  {isEs ? "franja continua" : "faixa contínua"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* 3x4 month grid with vertical Q1-Q4 rail */}
        <View style={styles.gridContainer}>
          {quarters.map((quarter, qIdx) => {
            const rangeText = quarter.label.split("·")[1]?.trim() ?? "";
            const isEven = qIdx % 2 === 0;
            const tabBg = isEven ? theme.headerBg : theme.accent;
            const tabInk = isEven ? theme.headerInk : theme.accentInk;
            return (
              <View key={quarter.key} style={styles.quarterRow}>
                <View style={[styles.quarterTab, { backgroundColor: tabBg }]}>
                  <Text style={[styles.quarterTabCode, { color: tabInk }]}>
                    {quarter.key}
                  </Text>
                  <Text
                    style={[
                      styles.quarterTabRange,
                      { color: tabInk, opacity: 0.85 },
                    ]}
                  >
                    {rangeText}
                  </Text>
                </View>

                <View style={styles.cardsRow}>
                  {quarter.months.map((month) => (
                    <PosterMonthCard
                      key={month.month}
                      month={month}
                      theme={theme}
                      copy={copy}
                    />
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* Extended Bottom Panel: 2-col area legend + Key Milestones + QR */}
        <View
          style={[
            styles.footer,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.subtleBg,
            },
          ]}
        >
          {/* 2-col expanded area legend */}
          <View style={styles.legendSection}>
            <Text style={[styles.panelTitle, { color: theme.headerBg }]}>
              {copy.pdf.legendTitle}
            </Text>
            <View style={styles.legendTwoCol}>
              {LIFE_AREAS.map((area) => {
                const visual = theme.areas[area];
                const areaGoals = goals
                  .filter((g) => g.area === area)
                  .slice(0, 2)
                  .map(
                    (g) =>
                      g.rule_config?.short_label?.trim() ||
                      suggestShortLabel(g.title, 20)
                  );
                const extraCount = Math.max(
                  0,
                  goals.filter((g) => g.area === area).length - 2
                );
                const summary =
                  areaGoals.length > 0
                    ? `${areaGoals.join(" · ")}${extraCount > 0 ? ` (+${extraCount})` : ""}`
                    : isEs
                      ? "Sin metas aún"
                      : "Sem metas ainda";

                return (
                  <View key={area} style={styles.legendAreaCard}>
                    <View style={styles.legendAreaHeader}>
                      <AreaShapeIcon
                        shape={visual.shape}
                        color={visual.color}
                        size={7.8}
                      />
                      <Text style={[styles.legendLabel, { color: theme.ink }]}>
                        {copy.areas[area]}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.legendAreaGoals,
                        { color: theme.mutedInk },
                      ]}
                    >
                      {summary}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Key milestones block (chronological) */}
          <View
            style={[
              styles.milestonesSection,
              { borderLeftColor: theme.gridLine },
            ]}
          >
            <Text style={[styles.panelTitle, { color: theme.headerBg }]}>
              {isEs ? "Hitos clave de 2027" : "Marcos-chave de 2027"}
            </Text>
            {keyMilestones.length === 0 ? (
              <Text style={[styles.milestoneTitle, { color: theme.mutedInk, marginLeft: 0 }]}>
                {isEs
                  ? "Agrega hitos puntuales para destacarlos aquí."
                  : "Adicione marcos pontuais para destacá-los aqui."}
              </Text>
            ) : (
              <View style={styles.milestoneList}>
                {keyMilestones.map((ms) => {
                  const visual = theme.areas[ms.area];
                  const shortText =
                    ms.rule_config?.short_label?.trim() ||
                    suggestShortLabel(ms.title, 20);
                  return (
                    <View key={ms.id} style={styles.milestoneItem}>
                      <Text
                        style={[
                          styles.milestoneDate,
                          { color: theme.accent },
                        ]}
                      >
                        {formatMilestoneDate(ms.start_date ?? "2027-01-01", copy)}
                      </Text>
                      <AreaShapeIcon
                        shape={visual.shape}
                        color={visual.color}
                        size={5.2}
                      />
                      <Text
                        style={[styles.milestoneTitle, { color: theme.ink }]}
                      >
                        {shortText}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Crisp SVG QR */}
          <View style={[styles.qrBox, { borderLeftColor: theme.gridLine }]}>
            <View
              style={[
                styles.qrFrame,
                {
                  borderColor: theme.gridLine,
                  backgroundColor: theme.paperBg,
                },
              ]}
            >
              <VectorQrCode
                value={qrUrl}
                size={mmToPt(22)}
                darkColor={theme.headerBg}
                lightColor={theme.paperBg}
              />
            </View>
            <Text style={[styles.qrTitle, { color: theme.headerBg }]}>
              {copy.pdf.qrCaption}
            </Text>
            <Text style={[styles.qrNote, { color: theme.mutedInk }]}>
              {copy.pdf.posterFooterNote}
            </Text>
          </View>
        </View>
      </View>

      {isWatermark ? (
        <WatermarkOverlay
          text={copy.pdf.watermarkText}
          widthPt={POSTER_SPEC.widthPt}
          heightPt={POSTER_SPEC.heightPt}
          color={theme.headerBg}
          fontSize={44}
        />
      ) : null}
    </Page>
  );
}
