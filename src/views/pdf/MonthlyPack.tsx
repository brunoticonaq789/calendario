import React from "react";
import { Page, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import {
  buildYearCalendar,
  CALENDAR_YEAR,
  type CalendarGoalInput,
  type MonthGoalSummary,
  type MonthGrid,
} from "@/core/calendar-engine";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { resolveTheme, type ResolvedTheme } from "@/core/palettes";
import { getDefaultMonthlyQuote, getMonthKey } from "@/core/quotes";
import {
  LIFE_AREAS,
  type PaletteId,
  type PaperSize,
  type WeekStart,
} from "@/models/schemas/common.schema";
import { PDF_FONT_FAMILY } from "./fonts";
import { formatPdfText, type PdfCopy } from "./pdf-copy";
import { AreaShapeIcon } from "./shapes";
import { WatermarkOverlay } from "./Watermark";

export interface MonthlyPackProps {
  displayName: string;
  paperSize: PaperSize;
  weekStart: WeekStart;
  paletteId: PaletteId;
  primaryColor?: string;
  accentColor?: string;
  monthlyQuotes?: Record<string, string>;
  goals: readonly CalendarGoalInput[];
  copy: PdfCopy;
  isWatermark?: boolean;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  BOB: "Bs",
  USD: "$",
  BRL: "R$",
};

function formatCompactAmount(value: unknown, currency: unknown): string | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  const code = typeof currency === "string" ? currency.toUpperCase() : "USD";
  const sym = CURRENCY_SYMBOL[code] ?? code;
  const formatted = num.toLocaleString("en-US", {
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  });
  return `${sym} ${formatted}`;
}

function getGoalFinancialBadge(
  goal: MonthGoalSummary,
  goalsById: Map<string, CalendarGoalInput>
): string | null {
  const full = goalsById.get(goal.goalId);
  const cfg = (full?.rule_config ?? goal.rule_config) as
    | Record<string, unknown>
    | undefined;
  if (!cfg) return null;
  return formatCompactAmount(
    cfg.target_amount ?? cfg.financial_target ?? cfg.amount,
    cfg.currency
  );
}

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
    position: "relative",
  },
  header: {
    borderRadius: 4,
    paddingHorizontal: mmToPt(6),
    paddingVertical: mmToPt(3.8),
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
    height: mmToPt(1.6),
  },
  monthTitle: {
    fontSize: 21,
    fontWeight: 700,
    lineHeight: 1.08,
  },
  headerSub: {
    fontSize: 8.2,
    marginTop: 2,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  badge: {
    borderWidth: 0.9,
    borderRadius: 2.5,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  paperTag: {
    fontSize: 6.2,
    marginTop: 2.5,
  },
  quoteStrip: {
    borderLeftWidth: 2.5,
    borderRadius: 2,
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    display: "flex",
    justifyContent: "center",
  },
  quoteText: {
    fontSize: 7.6,
    fontWeight: 400,
  },
  gridFrame: {
    borderWidth: 0.85,
    borderRadius: 3,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  weekdayBar: {
    display: "flex",
    flexDirection: "row",
    borderBottomWidth: 0.85,
  },
  weekdayCell: {
    width: "14.2857%",
    justifyContent: "center",
    alignItems: "center",
  },
  weekdayText: {
    fontSize: 7.4,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  weekRow: {
    display: "flex",
    flexDirection: "row",
  },
  dayCell: {
    width: "14.2857%",
    paddingTop: 3,
    paddingHorizontal: 3.5,
    paddingBottom: 2.5,
    display: "flex",
    flexDirection: "column",
  },
  dayTopRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2.5,
  },
  dayNum: {
    fontSize: 9,
    fontWeight: 700,
  },
  overflowPill: {
    borderRadius: 2,
    paddingHorizontal: 3,
    paddingVertical: 0.8,
    fontSize: 5.8,
    fontWeight: 700,
  },
  labelsStack: {
    display: "flex",
    flexDirection: "column",
    gap: 2.2,
  },
  labelChip: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 2,
    paddingHorizontal: 2.8,
    paddingVertical: 1.8,
    borderLeftWidth: 2,
  },
  labelText: {
    fontSize: 5.8,
    fontWeight: 700,
    marginLeft: 2.8,
    flex: 1,
  },
  bottomRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  goalsBox: {
    flex: 1.6,
    borderWidth: 0.75,
    borderRadius: 3,
    padding: 6.5,
    display: "flex",
    flexDirection: "column",
  },
  notesBox: {
    flex: 0.9,
    borderWidth: 0.75,
    borderRadius: 3,
    padding: 6.5,
    display: "flex",
    flexDirection: "column",
  },
  sectionTitle: {
    fontSize: 7,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  emptyNote: {
    fontSize: 6.4,
    lineHeight: 1.35,
  },
  goalRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3.2,
  },
  goalRowTextWrap: {
    flex: 1,
    marginLeft: 4,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  goalFullTitle: {
    fontSize: 6.3,
    fontWeight: 700,
    flex: 1,
  },
  goalBadgesWrap: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  moneyMicroBadge: {
    fontSize: 5.4,
    fontWeight: 700,
    paddingHorizontal: 3,
    paddingVertical: 0.9,
    borderRadius: 2,
    borderWidth: 0.5,
  },
  goalMetaTag: {
    fontSize: 5.6,
  },
  noteLine: {
    borderBottomWidth: 0.5,
    flex: 1,
    minHeight: 10,
  },
  footer: {
    borderTopWidth: 0.6,
    paddingTop: 3.5,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  miniLegend: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  miniLegendItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  miniLegendText: {
    fontSize: 5.7,
    marginLeft: 2.4,
  },
  pageNum: {
    fontSize: 6.1,
    fontWeight: 700,
  },
});

function formatGoalScheduleBadge(goal: MonthGoalSummary, copy: PdfCopy): string {
  if (goal.kind === "milestone") {
    const day = goal.start_date?.slice(8, 10) ?? "";
    return `${copy.kinds.milestone} · ${day}`;
  }
  if (goal.kind === "phase") {
    const s = goal.start_date?.slice(5) ?? "";
    const e = goal.end_date?.slice(5) ?? "";
    return `${copy.kinds.phase} · ${s}→${e}`;
  }
  const freq = goal.rule_config?.frequency;
  if (freq === "daily") return copy.locale === "es" ? "Diario" : "Diário";
  if (freq === "monthly") {
    return copy.locale === "es"
      ? `Día ${goal.rule_config?.dayOfMonth ?? 1}`
      : `Dia ${goal.rule_config?.dayOfMonth ?? 1}`;
  }
  return copy.kinds.habit;
}

function MonthlySheet({
  month,
  displayName,
  paperSize,
  theme,
  copy,
  quote,
  goalsById,
  isWatermark,
}: {
  month: MonthGrid;
  displayName: string;
  paperSize: PaperSize;
  theme: ResolvedTheme;
  copy: PdfCopy;
  quote: string;
  goalsById: Map<string, CalendarGoalInput>;
  isWatermark: boolean;
}) {
  const spec = getPaperSpec(paperSize, "portrait");
  const M = spec.safeMarginPt;
  const innerW = spec.printablePt.width;
  const innerH = spec.printablePt.height;

  const headerH = mmToPt(20);
  const gap0 = mmToPt(2.6);
  const quoteH = mmToPt(8);
  const gap1 = mmToPt(3.2);
  const weekdayBarH = mmToPt(7);
  const gap2 = mmToPt(3.8);
  const bottomH = mmToPt(46);
  const gap3 = mmToPt(3);
  const footerH = mmToPt(6.5);
  const gridFrameH =
    innerH - headerH - gap0 - quoteH - gap1 - bottomH - gap2 - footerH - gap3;
  const gridBodyH = gridFrameH - weekdayBarH;
  const rowH = gridBodyH / month.rowCount;

  const monthName = copy.months[String(month.month)] ?? String(month.month);
  const paperLabel =
    paperSize === "letter" ? "Letter · 215.9 × 279.4 mm" : "A4 · 210 × 297 mm";
  const safeName = displayName.trim() || copy.brand;
  const isEs = copy.locale === "es";

  const listedGoals = month.monthGoals.slice(0, 7);
  const extraListedGoals = Math.max(0, month.monthGoals.length - 7);

  return (
    <Page
      size={{ width: spec.widthPt, height: spec.heightPt }}
      style={[styles.page, { backgroundColor: theme.paperBg }]}
    >
      <View
        style={{
          marginTop: M,
          marginRight: M,
          marginBottom: M,
          marginLeft: M,
          width: innerW,
          height: innerH,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Month Header */}
        <View
          style={[
            styles.header,
            { height: headerH, backgroundColor: theme.headerBg },
          ]}
        >
          <View>
            <Text style={[styles.monthTitle, { color: theme.headerInk }]}>
              {monthName} {copy.year}
            </Text>
            <Text style={[styles.headerSub, { color: theme.headerMuted }]}>
              {safeName} · {copy.brand}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Text
              style={[
                styles.badge,
                {
                  borderColor: theme.headerMuted,
                  color: theme.headerInk,
                },
              ]}
            >
              {formatPdfText(copy.pdf.monthlyBadge, { month: month.month })}
            </Text>
            <Text style={[styles.paperTag, { color: theme.headerMuted }]}>
              {paperLabel} · {month.rowCount} {isEs ? "filas" : "linhas"}
            </Text>
          </View>

          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: theme.accent },
            ]}
          />
        </View>

        {/* Discrete motivational quote strip */}
        <View
          style={[
            styles.quoteStrip,
            {
              marginTop: gap0,
              height: quoteH,
              backgroundColor: theme.accentTint,
              borderLeftColor: theme.accent,
            },
          ]}
        >
          <Text style={[styles.quoteText, { color: theme.ink }]}>
            “{quote}”
          </Text>
        </View>

        {/* Calendar Grid (dynamic 4/5/6 rows) */}
        <View
          style={[
            styles.gridFrame,
            {
              marginTop: gap1,
              height: gridFrameH,
              borderColor: theme.gridLine,
            },
          ]}
        >
          <View
            style={[
              styles.weekdayBar,
              {
                height: weekdayBarH,
                backgroundColor: theme.subtleBg,
                borderBottomColor: theme.gridLine,
              },
            ]}
          >
            {month.weekdayOrder.map((dow, idx) => {
              const isWeekend = dow === 0 || dow === 6;
              return (
                <View
                  key={dow}
                  style={[
                    styles.weekdayCell,
                    {
                      borderRightWidth: idx === 6 ? 0 : 0.5,
                      borderRightColor: theme.gridLine,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.weekdayText,
                      { color: isWeekend ? theme.accent : theme.headerBg },
                    ]}
                  >
                    {copy.weekdaysShort[String(dow)]}
                  </Text>
                </View>
              );
            })}
          </View>

          {month.weeks.map((week, rowIdx) => (
            <View key={rowIdx} style={[styles.weekRow, { height: rowH }]}>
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
                          borderRightWidth: isLastCol ? 0 : 0.5,
                          borderBottomWidth: isLastRow ? 0 : 0.5,
                          borderRightColor: theme.gridLine,
                          borderBottomColor: theme.gridLine,
                        },
                      ]}
                    />
                  );
                }

                const isWeekend = cell.dayOfWeek === 0 || cell.dayOfWeek === 6;
                const hasMilestone = cell.entries.some(
                  (e) => e.kind === "milestone"
                );

                return (
                  <View
                    key={cell.date}
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: isWeekend ? "#FAFCFB" : theme.paperBg,
                        borderRightWidth: isLastCol ? 0 : 0.5,
                        borderBottomWidth: isLastRow ? 0 : 0.5,
                        borderRightColor: theme.gridLine,
                        borderBottomColor: theme.gridLine,
                      },
                    ]}
                  >
                    <View style={styles.dayTopRow}>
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

                      {cell.overflowCount > 0 ? (
                        <Text
                          style={[
                            styles.overflowPill,
                            {
                              backgroundColor: theme.headerBg,
                              color: theme.headerInk,
                            },
                          ]}
                        >
                          +{cell.overflowCount}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.labelsStack}>
                      {cell.visibleLabels.slice(0, 2).map((entry) => {
                        const visual = theme.areas[entry.area];
                        return (
                          <View
                            key={`${cell.date}-${entry.goalId}`}
                            style={[
                              styles.labelChip,
                              {
                                backgroundColor: visual.tintBg,
                                borderLeftColor: visual.color,
                              },
                            ]}
                          >
                            <AreaShapeIcon
                              shape={visual.shape}
                              color={visual.color}
                              size={5.2}
                            />
                            <Text
                              style={[styles.labelText, { color: theme.ink }]}
                            >
                              {entry.shortLabel}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Bottom row: "Metas de este mes" + Notes */}
        <View
          style={[
            styles.bottomRow,
            { marginTop: gap2, height: bottomH, gap: mmToPt(3.8) },
          ]}
        >
          <View
            style={[
              styles.goalsBox,
              {
                borderColor: theme.gridLine,
                backgroundColor: theme.subtleBg,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
              {isEs ? "Metas de este mes" : "Metas deste mês"}
            </Text>

            {listedGoals.length === 0 ? (
              <Text style={[styles.emptyNote, { color: theme.mutedInk }]}>
                {isEs
                  ? "Mes despejado para descanso o enfoque libre."
                  : "Mês livre para descanso ou foco aberto."}
              </Text>
            ) : (
              listedGoals.map((goal) => {
                const visual = theme.areas[goal.area];
                const moneyBadge = getGoalFinancialBadge(goal, goalsById);
                return (
                  <View key={goal.goalId} style={styles.goalRow}>
                    <Svg width={7.5} height={7.5} viewBox="0 0 10 10">
                      <Rect
                        x={0.8}
                        y={0.8}
                        width={8.4}
                        height={8.4}
                        rx={1.2}
                        fill="#FFFFFF"
                        stroke={theme.headerBg}
                        strokeWidth={1.1}
                      />
                    </Svg>
                    <View style={{ marginLeft: 3.5 }}>
                      <AreaShapeIcon
                        shape={visual.shape}
                        color={visual.color}
                        size={5.8}
                      />
                    </View>
                    <View style={styles.goalRowTextWrap}>
                      <Text
                        style={[styles.goalFullTitle, { color: theme.ink }]}
                      >
                        {goal.title}
                      </Text>
                      <View style={styles.goalBadgesWrap}>
                        {moneyBadge ? (
                          <Text
                            style={[
                              styles.moneyMicroBadge,
                              {
                                color: visual.color,
                                borderColor: visual.color,
                                backgroundColor: visual.tintBg,
                              },
                            ]}
                          >
                            {moneyBadge}
                          </Text>
                        ) : null}
                        <Text
                          style={[
                            styles.goalMetaTag,
                            { color: theme.mutedInk },
                          ]}
                        >
                          {formatGoalScheduleBadge(goal, copy)}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}

            {extraListedGoals > 0 ? (
              <Text
                style={[
                  styles.emptyNote,
                  { color: theme.accent, marginTop: 1.5, fontWeight: 700 },
                ]}
              >
                +{extraListedGoals}{" "}
                {isEs
                  ? "metas adicionales (ver Mini Libro)"
                  : "metas adicionais (ver Mini Livro)"}
              </Text>
            ) : null}
          </View>

          <View
            style={[
              styles.notesBox,
              {
                borderColor: theme.gridLine,
                backgroundColor: theme.paperBg,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
              {copy.pdf.monthlyNotesTitle}
            </Text>
            {[0, 1, 2, 3, 4].map((lineIdx) => (
              <View
                key={lineIdx}
                style={[styles.noteLine, { borderBottomColor: theme.gridLine }]}
              />
            ))}
          </View>
        </View>

        {/* Compact area legend + page number footer */}
        <View
          style={[
            styles.footer,
            {
              marginTop: gap3,
              height: footerH,
              borderTopColor: theme.gridLine,
            },
          ]}
        >
          <View style={styles.miniLegend}>
            {LIFE_AREAS.map((area) => {
              const visual = theme.areas[area];
              return (
                <View key={area} style={styles.miniLegendItem}>
                  <AreaShapeIcon
                    shape={visual.shape}
                    color={visual.color}
                    size={5.2}
                  />
                  <Text
                    style={[styles.miniLegendText, { color: theme.mutedInk }]}
                  >
                    {copy.areas[area]}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text style={[styles.pageNum, { color: theme.headerBg }]}>
            {month.month + 1} / 14
          </Text>
        </View>
      </View>

      {isWatermark ? (
        <WatermarkOverlay
          text={copy.pdf.watermarkText}
          widthPt={spec.widthPt}
          heightPt={spec.heightPt}
          color={theme.headerBg}
          fontSize={32}
        />
      ) : null}
    </Page>
  );
}

export function MonthlyPack({
  displayName,
  paperSize,
  weekStart,
  paletteId,
  primaryColor,
  accentColor,
  monthlyQuotes,
  goals,
  copy,
  isWatermark = false,
}: MonthlyPackProps) {
  const theme = resolveTheme(paletteId, {
    primary_color: primaryColor,
    accent_color: accentColor,
  });
  const yearCalendar = buildYearCalendar(CALENDAR_YEAR, weekStart, goals);
  const goalsById = new Map(goals.map((g) => [g.id, g]));

  return (
    <>
      {yearCalendar.months.map((month) => {
        const key = getMonthKey(month.month);
        const quote =
          monthlyQuotes?.[key]?.trim() ||
          getDefaultMonthlyQuote(copy.locale, month.month);
        return (
          <MonthlySheet
            key={month.month}
            month={month}
            displayName={displayName}
            paperSize={paperSize}
            theme={theme}
            copy={copy}
            quote={quote}
            goalsById={goalsById}
            isWatermark={isWatermark}
          />
        );
      })}
    </>
  );
}