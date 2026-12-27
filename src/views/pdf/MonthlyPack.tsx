import React from "react";
import { Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import {
  buildYearCalendar,
  CALENDAR_YEAR,
  type CalendarGoalInput,
  type MonthGrid,
} from "@/core/calendar-engine";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { getPalette, type PrintPalette } from "@/core/palettes";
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
  goals: readonly CalendarGoalInput[];
  copy: PdfCopy;
  isWatermark?: boolean;
}

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
    position: "relative",
  },
  header: {
    borderRadius: 4,
    paddingHorizontal: mmToPt(6),
    paddingVertical: mmToPt(4.2),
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
    fontSize: 22,
    fontWeight: 700,
    lineHeight: 1.1,
  },
  headerSub: {
    fontSize: 8.5,
    marginTop: 2,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  badge: {
    borderWidth: 0.9,
    borderRadius: 2.5,
    paddingHorizontal: 7,
    paddingVertical: 3,
    fontSize: 7.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  paperTag: {
    fontSize: 6.5,
    marginTop: 3,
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
    fontSize: 7.5,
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
    paddingTop: 3.5,
    paddingHorizontal: 4,
    paddingBottom: 3,
    display: "flex",
    flexDirection: "column",
  },
  dayTopRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 3,
  },
  dayNum: {
    fontSize: 9.5,
    fontWeight: 700,
  },
  overflowPill: {
    borderRadius: 2,
    paddingHorizontal: 3.5,
    paddingVertical: 1,
    fontSize: 6,
    fontWeight: 700,
  },
  labelsStack: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  labelChip: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 2,
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderLeftWidth: 2,
  },
  labelText: {
    fontSize: 6.2,
    fontWeight: 700,
    marginLeft: 3,
    flex: 1,
  },
  bottomRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overflowBox: {
    flex: 1.35,
    borderWidth: 0.75,
    borderRadius: 3,
    padding: 7,
    display: "flex",
    flexDirection: "column",
  },
  notesBox: {
    flex: 1,
    borderWidth: 0.75,
    borderRadius: 3,
    padding: 7,
    display: "flex",
    flexDirection: "column",
  },
  sectionTitle: {
    fontSize: 7.2,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  emptyNote: {
    fontSize: 6.6,
    lineHeight: 1.35,
  },
  overflowItemRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 2.8,
  },
  overflowDayBadge: {
    fontSize: 6.2,
    fontWeight: 700,
    width: 24,
  },
  overflowEntriesWrap: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
  },
  overflowEntryLine: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  overflowEntryText: {
    fontSize: 6.1,
    marginLeft: 3,
    flex: 1,
  },
  noteLine: {
    borderBottomWidth: 0.5,
    flex: 1,
    minHeight: 10,
  },
  footer: {
    borderTopWidth: 0.6,
    paddingTop: 4,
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
    flexWrap: "wrap",
  },
  miniLegendItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  miniLegendText: {
    fontSize: 5.8,
    marginLeft: 2.5,
  },
  pageNum: {
    fontSize: 6.2,
    fontWeight: 700,
  },
});

function MonthlySheet({
  month,
  displayName,
  paperSize,
  palette,
  copy,
  isWatermark,
}: {
  month: MonthGrid;
  displayName: string;
  paperSize: PaperSize;
  palette: PrintPalette;
  copy: PdfCopy;
  isWatermark: boolean;
}) {
  const spec = getPaperSpec(paperSize, "portrait");
  const M = spec.safeMarginPt;
  const innerW = spec.printablePt.width;
  const innerH = spec.printablePt.height;

  const headerH = mmToPt(22);
  const gap1 = mmToPt(4.5);
  const weekdayBarH = mmToPt(7.5);
  const gap2 = mmToPt(4.5);
  const bottomH = mmToPt(44);
  const gap3 = mmToPt(3.5);
  const footerH = mmToPt(7);
  const gridFrameH = innerH - headerH - gap1 - bottomH - gap2 - footerH - gap3;
  const gridBodyH = gridFrameH - weekdayBarH;
  const rowH = gridBodyH / month.rowCount; // Dynamic 4 / 5 / 6 rows exact height!

  const monthName = copy.months[String(month.month)] ?? String(month.month);
  const paperLabel =
    paperSize === "letter" ? "Letter · 215.9 × 279.4 mm" : "A4 · 210 × 297 mm";
  const safeName = displayName.trim() || copy.brand;
  const visibleOverflowItems = month.overflowLegend.slice(0, 6);
  const extraOverflowDays = Math.max(0, month.overflowLegend.length - 6);

  return (
    <Page
      size={{ width: spec.widthPt, height: spec.heightPt }}
      style={[styles.page, { backgroundColor: palette.paperBg }]}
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
            { height: headerH, backgroundColor: palette.headerBg },
          ]}
        >
          <View>
            <Text style={[styles.monthTitle, { color: palette.headerInk }]}>
              {monthName} {copy.year}
            </Text>
            <Text style={[styles.headerSub, { color: palette.headerMuted }]}>
              {safeName} · {copy.brand}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <Text
              style={[
                styles.badge,
                {
                  borderColor: palette.headerMuted,
                  color: palette.headerInk,
                },
              ]}
            >
              {formatPdfText(copy.pdf.monthlyBadge, { month: month.month })}
            </Text>
            <Text style={[styles.paperTag, { color: palette.headerMuted }]}>
              {paperLabel} · {month.rowCount} {copy.locale === "es" ? "filas" : "linhas"}
            </Text>
          </View>

          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: palette.accent },
            ]}
          />
        </View>

        {/* Calendar Grid (dynamic 4/5/6 rows) */}
        <View
          style={[
            styles.gridFrame,
            {
              marginTop: gap1,
              height: gridFrameH,
              borderColor: palette.gridLine,
            },
          ]}
        >
          <View
            style={[
              styles.weekdayBar,
              {
                height: weekdayBarH,
                backgroundColor: palette.subtleBg,
                borderBottomColor: palette.gridLine,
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
                      borderRightColor: palette.gridLine,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.weekdayText,
                      { color: isWeekend ? palette.accent : palette.headerBg },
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
                          borderRightColor: palette.gridLine,
                          borderBottomColor: palette.gridLine,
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
                        backgroundColor: isWeekend ? "#FBFDFC" : palette.paperBg,
                        borderRightWidth: isLastCol ? 0 : 0.5,
                        borderBottomWidth: isLastRow ? 0 : 0.5,
                        borderRightColor: palette.gridLine,
                        borderBottomColor: palette.gridLine,
                      },
                    ]}
                  >
                    <View style={styles.dayTopRow}>
                      <Text
                        style={[
                          styles.dayNum,
                          {
                            color: hasMilestone
                              ? palette.headerBg
                              : isWeekend
                                ? palette.mutedInk
                                : palette.ink,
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
                              backgroundColor: palette.headerBg,
                              color: palette.headerInk,
                            },
                          ]}
                        >
                          +{cell.overflowCount}
                        </Text>
                      ) : null}
                    </View>

                    {/* Max 2 visible short labels per cell (strict SPEC v1.0 rule) */}
                    <View style={styles.labelsStack}>
                      {cell.visibleLabels.slice(0, 2).map((entry) => {
                        const visual = palette.areas[entry.area];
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
                              size={5.8}
                            />
                            <Text
                              style={[
                                styles.labelText,
                                { color: palette.ink },
                              ]}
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

        {/* Bottom row: Overflow Legend (+N) + Monthly Notes */}
        <View
          style={[
            styles.bottomRow,
            { marginTop: gap2, height: bottomH, gap: mmToPt(4) },
          ]}
        >
          <View
            style={[
              styles.overflowBox,
              {
                borderColor: palette.gridLine,
                backgroundColor: palette.subtleBg,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
              {copy.pdf.monthlyOverflowTitle}
            </Text>

            {visibleOverflowItems.length === 0 ? (
              <Text style={[styles.emptyNote, { color: palette.mutedInk }]}>
                {copy.pdf.monthlyNoOverflow}
              </Text>
            ) : (
              visibleOverflowItems.map((item) => (
                <View key={item.date} style={styles.overflowItemRow}>
                  <Text
                    style={[
                      styles.overflowDayBadge,
                      { color: palette.headerBg },
                    ]}
                  >
                    {String(item.day).padStart(2, "0")}:
                  </Text>
                  <View style={styles.overflowEntriesWrap}>
                    {item.hiddenEntries.slice(0, 2).map((entry) => {
                      const visual = palette.areas[entry.area];
                      return (
                        <View
                          key={`${item.date}-${entry.goalId}`}
                          style={styles.overflowEntryLine}
                        >
                          <AreaShapeIcon
                            shape={visual.shape}
                            color={visual.color}
                            size={5.2}
                          />
                          <Text
                            style={[
                              styles.overflowEntryText,
                              { color: palette.ink },
                            ]}
                          >
                            {entry.title}
                          </Text>
                        </View>
                      );
                    })}
                    {item.hiddenEntries.length > 2 ? (
                      <Text
                        style={[
                          styles.overflowEntryText,
                          { color: palette.mutedInk, marginLeft: 0 },
                        ]}
                      >
                        +{item.hiddenEntries.length - 2}{" "}
                        {copy.locale === "es" ? "más" : "mais"}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))
            )}
            {extraOverflowDays > 0 ? (
              <Text
                style={[
                  styles.emptyNote,
                  { color: palette.accent, marginTop: 2, fontWeight: 700 },
                ]}
              >
                +{extraOverflowDays}{" "}
                {copy.locale === "es"
                  ? "días adicionales con metas"
                  : "dias adicionais com metas"}
              </Text>
            ) : null}
          </View>

          <View
            style={[
              styles.notesBox,
              {
                borderColor: palette.gridLine,
                backgroundColor: palette.paperBg,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
              {copy.pdf.monthlyNotesTitle}
            </Text>
            {[0, 1, 2, 3, 4].map((lineIdx) => (
              <View
                key={lineIdx}
                style={[
                  styles.noteLine,
                  { borderBottomColor: palette.gridLine },
                ]}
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
              borderTopColor: palette.gridLine,
            },
          ]}
        >
          <View style={styles.miniLegend}>
            {LIFE_AREAS.map((area) => {
              const visual = palette.areas[area];
              return (
                <View key={area} style={styles.miniLegendItem}>
                  <AreaShapeIcon
                    shape={visual.shape}
                    color={visual.color}
                    size={5.5}
                  />
                  <Text
                    style={[styles.miniLegendText, { color: palette.mutedInk }]}
                  >
                    {copy.areas[area]}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text style={[styles.pageNum, { color: palette.headerBg }]}>
            {month.month + 1} / 14
          </Text>
        </View>
      </View>

      {isWatermark ? (
        <WatermarkOverlay
          text={copy.pdf.watermarkText}
          widthPt={spec.widthPt}
          heightPt={spec.heightPt}
          color={palette.headerBg}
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
  goals,
  copy,
  isWatermark = false,
}: MonthlyPackProps) {
  const palette = getPalette(paletteId);
  const yearCalendar = buildYearCalendar(CALENDAR_YEAR, weekStart, goals);

  return (
    <>
      {yearCalendar.months.map((month) => (
        <MonthlySheet
          key={month.month}
          month={month}
          displayName={displayName}
          paperSize={paperSize}
          palette={palette}
          copy={copy}
          isWatermark={isWatermark}
        />
      ))}
    </>
  );
}
