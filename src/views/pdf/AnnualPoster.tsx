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
  goals: readonly CalendarGoalInput[];
  qrUrl: string;
  copy: PdfCopy;
  isWatermark?: boolean;
}

const POSTER_SPEC = getPaperSpec("a3", "portrait"); // 297 × 420 mm exact
const M = POSTER_SPEC.safeMarginPt; // >= 12 mm (34.0158 pt)
const INNER_W = POSTER_SPEC.printablePt.width;
const INNER_H = POSTER_SPEC.printablePt.height;

const HEADER_H = mmToPt(40);
const HEADER_GAP = mmToPt(6);
const FOOTER_H = mmToPt(32);
const FOOTER_GAP = mmToPt(6);
const GRID_H = INNER_H - HEADER_H - HEADER_GAP - FOOTER_H - FOOTER_GAP;
const Q_RAIL_W = mmToPt(12);
const Q_RAIL_GAP = mmToPt(3.5);
const MONTHS_AREA_W = INNER_W - Q_RAIL_W - Q_RAIL_GAP;
const ROW_GAP = mmToPt(4.5);
const COL_GAP = mmToPt(4.5);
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
    paddingHorizontal: mmToPt(9),
    paddingVertical: mmToPt(5.5),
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
    height: mmToPt(2.2),
  },
  headerLeft: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  headerYear: {
    fontSize: 54,
    fontWeight: 700,
    letterSpacing: -1.5,
    lineHeight: 1,
    marginRight: mmToPt(7),
  },
  headerDivider: {
    width: 1.5,
    height: mmToPt(21),
    marginRight: mmToPt(7),
  },
  headerMeta: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  headerKicker: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  headerName: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.15,
    marginBottom: 3,
  },
  headerSubtitle: {
    fontSize: 9.5,
    fontWeight: 400,
  },
  headerRightBadge: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "flex-end",
  },
  headerBadgeTop: {
    fontSize: 7.5,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  headerBadgeBottom: {
    fontSize: 10,
    fontWeight: 700,
    marginTop: 2,
  },
  gridContainer: {
    marginTop: HEADER_GAP,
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
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 0.4,
  },
  quarterTabRange: {
    fontSize: 5.5,
    fontWeight: 700,
    letterSpacing: 0.4,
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
    height: mmToPt(8),
    paddingHorizontal: 7,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.6,
  },
  monthTitle: {
    fontSize: 9.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  monthNum: {
    fontSize: 7.5,
    fontWeight: 700,
  },
  weekdayRow: {
    height: mmToPt(5.2),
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
    fontSize: 6.2,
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
    paddingTop: 2.2,
    paddingHorizontal: 2.4,
    paddingBottom: 2,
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
    fontSize: 6.6,
    fontWeight: 700,
  },
  overflowDotText: {
    fontSize: 4.8,
    fontWeight: 700,
  },
  dotsRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "nowrap",
    gap: 1.5,
    marginTop: 1,
  },
  footer: {
    marginTop: FOOTER_GAP,
    height: FOOTER_H,
    borderWidth: 0.85,
    borderRadius: 4,
    paddingHorizontal: mmToPt(6),
    paddingVertical: mmToPt(3.8),
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  legendSection: {
    flex: 1,
    paddingRight: mmToPt(6),
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  legendTitleRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  legendTitle: {
    fontSize: 7.5,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  legendKindsRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  legendKindItem: {
    fontSize: 6.5,
    fontWeight: 400,
  },
  legendGrid: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
  },
  legendItem: {
    width: "33.3333%",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  legendLabel: {
    fontSize: 8.2,
    fontWeight: 700,
    marginLeft: 5,
  },
  qrBox: {
    width: mmToPt(52),
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    borderLeftWidth: 0.75,
    paddingLeft: mmToPt(5),
  },
  qrTextCol: {
    flex: 1,
    paddingRight: 7,
    alignItems: "flex-end",
  },
  qrTitle: {
    fontSize: 7.2,
    fontWeight: 700,
    textAlign: "right",
    marginBottom: 2,
  },
  qrNote: {
    fontSize: 5.8,
    textAlign: "right",
    lineHeight: 1.3,
  },
  qrFrame: {
    padding: 2,
    borderWidth: 0.6,
    borderRadius: 2,
  },
});

function PosterMonthCard({
  month,
  palette,
  copy,
}: {
  month: MonthGrid;
  palette: PrintPalette;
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
          borderColor: palette.gridLine,
          backgroundColor: palette.paperBg,
        },
      ]}
    >
      <View
        style={[
          styles.monthCardHeader,
          {
            backgroundColor: palette.subtleBg,
            borderBottomColor: palette.gridLine,
          },
        ]}
      >
        <Text style={[styles.monthTitle, { color: palette.headerBg }]}>
          {monthLabel}
        </Text>
        <Text style={[styles.monthNum, { color: palette.accent }]}>
          {monthNumber}
        </Text>
      </View>

      <View
        style={[
          styles.weekdayRow,
          {
            borderBottomColor: palette.gridLine,
            backgroundColor: palette.paperBg,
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
                  { color: isWeekend ? palette.accent : palette.mutedInk },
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
                        borderRightColor: palette.gridLine,
                        borderBottomColor: palette.gridLine,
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
                ? palette.areas[firstPhase.area].tintBg
                : palette.paperBg;

              // Unique area dots (up to 3 geometric icons + +N indicator)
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
                      borderRightColor: palette.gridLine,
                      borderBottomColor: palette.gridLine,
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
                            ? palette.headerBg
                            : isWeekend
                              ? palette.mutedInk
                              : palette.ink,
                        },
                      ]}
                    >
                      {cell.day}
                    </Text>
                    {extraAreas > 0 ? (
                      <Text
                        style={[
                          styles.overflowDotText,
                          { color: palette.accent },
                        ]}
                      >
                        +{extraAreas}
                      </Text>
                    ) : null}
                  </View>

                  {shownAreas.length > 0 ? (
                    <View style={styles.dotsRow}>
                      {shownAreas.map((area) => {
                        const visual = palette.areas[area];
                        return (
                          <AreaShapeIcon
                            key={area}
                            shape={visual.shape}
                            color={visual.color}
                            size={5.2}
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

export function AnnualPoster({
  displayName,
  weekStart,
  paletteId,
  goals,
  qrUrl,
  copy,
  isWatermark = false,
}: AnnualPosterProps) {
  const palette = getPalette(paletteId);
  const yearCalendar = buildYearCalendar(CALENDAR_YEAR, weekStart, goals);

  const quarters = [
    { key: "Q1", label: copy.quarters.q1, months: yearCalendar.months.slice(0, 3) },
    { key: "Q2", label: copy.quarters.q2, months: yearCalendar.months.slice(3, 6) },
    { key: "Q3", label: copy.quarters.q3, months: yearCalendar.months.slice(6, 9) },
    { key: "Q4", label: copy.quarters.q4, months: yearCalendar.months.slice(9, 12) },
  ];

  const safeName = displayName.trim() || copy.brand;

  return (
    <Page
      size={{ width: POSTER_SPEC.widthPt, height: POSTER_SPEC.heightPt }}
      style={[styles.page, { backgroundColor: palette.paperBg }]}
    >
      <View style={styles.inner}>
        {/* Editorial solid header block */}
        <View style={[styles.header, { backgroundColor: palette.headerBg }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.headerYear, { color: palette.headerInk }]}>
              {copy.year}
            </Text>
            <View
              style={[
                styles.headerDivider,
                { backgroundColor: palette.headerMuted },
              ]}
            />
            <View style={styles.headerMeta}>
              <Text
                style={[styles.headerKicker, { color: palette.headerMuted }]}
              >
                {copy.brand}
              </Text>
              <Text style={[styles.headerName, { color: palette.headerInk }]}>
                {safeName}
              </Text>
              <Text
                style={[styles.headerSubtitle, { color: palette.headerMuted }]}
              >
                {copy.pdf.posterSubtitle}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.headerRightBadge,
              { borderColor: palette.headerMuted },
            ]}
          >
            <Text
              style={[styles.headerBadgeTop, { color: palette.headerMuted }]}
            >
              A3 · 297 × 420 mm
            </Text>
            <Text
              style={[styles.headerBadgeBottom, { color: palette.headerInk }]}
            >
              365 {copy.locale === "es" ? "días" : "dias"}
            </Text>
          </View>

          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: palette.accent },
            ]}
          />
        </View>

        {/* 3x4 month grid with vertical Q1-Q4 rail */}
        <View style={styles.gridContainer}>
          {quarters.map((quarter, qIdx) => {
            const rangeText = quarter.label.split("·")[1]?.trim() ?? "";
            const isEven = qIdx % 2 === 0;
            return (
              <View key={quarter.key} style={styles.quarterRow}>
                <View
                  style={[
                    styles.quarterTab,
                    {
                      backgroundColor: isEven
                        ? palette.headerBg
                        : palette.accent,
                    },
                  ]}
                >
                  <Text
                    style={[styles.quarterTabCode, { color: palette.headerInk }]}
                  >
                    {quarter.key}
                  </Text>
                  <Text
                    style={[
                      styles.quarterTabRange,
                      { color: palette.headerMuted },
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
                      palette={palette}
                      copy={copy}
                    />
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* Bottom legend + vector QR code */}
        <View
          style={[
            styles.footer,
            {
              borderColor: palette.gridLine,
              backgroundColor: palette.subtleBg,
            },
          ]}
        >
          <View style={styles.legendSection}>
            <View style={styles.legendTitleRow}>
              <Text style={[styles.legendTitle, { color: palette.headerBg }]}>
                {copy.pdf.legendTitle}
              </Text>
              <View style={styles.legendKindsRow}>
                <Text
                  style={[styles.legendKindItem, { color: palette.mutedInk }]}
                >
                  {copy.kinds.milestone}: {copy.locale === "es" ? "día destacado" : "dia em destaque"}
                </Text>
                <Text
                  style={[styles.legendKindItem, { color: palette.mutedInk }]}
                >
                  {copy.kinds.phase}: {copy.locale === "es" ? "fondo suave" : "fundo suave"}
                </Text>
                <Text
                  style={[styles.legendKindItem, { color: palette.mutedInk }]}
                >
                  {copy.kinds.habit}: {copy.locale === "es" ? "símbolo recurrente" : "símbolo recorrente"}
                </Text>
              </View>
            </View>

            <View style={styles.legendGrid}>
              {LIFE_AREAS.map((area) => {
                const visual = palette.areas[area];
                return (
                  <View key={area} style={styles.legendItem}>
                    <AreaShapeIcon
                      shape={visual.shape}
                      color={visual.color}
                      size={9.5}
                    />
                    <Text style={[styles.legendLabel, { color: palette.ink }]}>
                      {copy.areas[area]}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={[styles.qrBox, { borderLeftColor: palette.gridLine }]}>
            <View style={styles.qrTextCol}>
              <Text style={[styles.qrTitle, { color: palette.headerBg }]}>
                {copy.pdf.qrCaption}
              </Text>
              <Text style={[styles.qrNote, { color: palette.mutedInk }]}>
                {copy.pdf.posterFooterNote}
              </Text>
            </View>
            <View
              style={[
                styles.qrFrame,
                {
                  borderColor: palette.gridLine,
                  backgroundColor: palette.paperBg,
                },
              ]}
            >
              <VectorQrCode
                value={qrUrl}
                size={mmToPt(20)}
                darkColor={palette.headerBg}
                lightColor={palette.paperBg}
              />
            </View>
          </View>
        </View>
      </View>

      {isWatermark ? (
        <WatermarkOverlay
          text={copy.pdf.watermarkText}
          widthPt={POSTER_SPEC.widthPt}
          heightPt={POSTER_SPEC.heightPt}
          color={palette.headerBg}
          fontSize={44}
        />
      ) : null}
    </Page>
  );
}
