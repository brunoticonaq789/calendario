import React from "react";
import { Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { getPalette } from "@/core/palettes";
import type { PaletteId, PaperSize } from "@/models/schemas/common.schema";
import { PDF_FONT_FAMILY } from "./fonts";
import { formatPdfText, type PdfCopy } from "./pdf-copy";
import { AreaShapeIcon } from "./shapes";

export interface PrintGuidePageProps {
  paperSize: PaperSize;
  paletteId: PaletteId;
  copy: PdfCopy;
}

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
  },
  header: {
    borderRadius: 4,
    paddingHorizontal: mmToPt(7),
    paddingVertical: mmToPt(7),
    position: "relative",
    overflow: "hidden",
  },
  headerAccentStrip: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: mmToPt(2),
  },
  kicker: {
    fontSize: 8,
    fontWeight: 700,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.2,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 9.5,
    lineHeight: 1.4,
  },
  card: {
    borderWidth: 0.85,
    borderRadius: 4,
    padding: mmToPt(5),
    marginTop: mmToPt(5.5),
  },
  sectionTitle: {
    fontSize: 10.5,
    fontWeight: 700,
    marginBottom: 8,
  },
  rowTwoCol: {
    display: "flex",
    flexDirection: "row",
    gap: mmToPt(4),
  },
  colBox: {
    flex: 1,
    borderWidth: 0.65,
    borderRadius: 3,
    padding: mmToPt(3.8),
  },
  boxLabel: {
    fontSize: 8.5,
    fontWeight: 700,
    marginBottom: 4,
  },
  boxDesc: {
    fontSize: 8,
    lineHeight: 1.42,
  },
  settingItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  settingNum: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
    marginTop: 1,
  },
  settingNumText: {
    fontSize: 8.5,
    fontWeight: 700,
  },
  settingBody: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 9,
    fontWeight: 700,
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 8,
    lineHeight: 1.4,
  },
  checkRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  checkText: {
    fontSize: 8.2,
    marginLeft: 7,
    flex: 1,
    lineHeight: 1.35,
  },
  footer: {
    marginTop: "auto",
    borderTopWidth: 0.7,
    paddingTop: 6,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerNote: {
    fontSize: 7.2,
  },
  pageNum: {
    fontSize: 7.2,
    fontWeight: 700,
  },
});

export function PrintGuidePage({
  paperSize,
  paletteId,
  copy,
}: PrintGuidePageProps) {
  const spec = getPaperSpec(paperSize, "portrait");
  const M = spec.safeMarginPt;
  const palette = getPalette(paletteId);
  const paperName = copy.paperNames[paperSize];
  const g = copy.pdf.printGuide;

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
          width: spec.printablePt.width,
          height: spec.printablePt.height,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <View style={[styles.header, { backgroundColor: palette.headerBg }]}>
          <Text style={[styles.kicker, { color: palette.headerMuted }]}>
            {g.kicker}
          </Text>
          <Text style={[styles.title, { color: palette.headerInk }]}>
            {g.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.headerMuted }]}>
            {g.subtitle}
          </Text>
          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: palette.accent },
            ]}
          />
        </View>

        {/* Section 1: Formats */}
        <View
          style={[
            styles.card,
            {
              borderColor: palette.gridLine,
              backgroundColor: palette.subtleBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
            {g.sectionSpecsTitle}
          </Text>
          <View style={styles.rowTwoCol}>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: palette.gridLine,
                  backgroundColor: palette.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: palette.headerBg }]}>
                {g.specPosterLabel}
              </Text>
              <Text style={[styles.boxDesc, { color: palette.ink }]}>
                {g.specPosterValue}
              </Text>
            </View>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: palette.gridLine,
                  backgroundColor: palette.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: palette.headerBg }]}>
                {g.specMonthlyLabel}
              </Text>
              <Text style={[styles.boxDesc, { color: palette.ink }]}>
                {formatPdfText(g.specMonthlyValue, { paperName })}
              </Text>
            </View>
          </View>
        </View>

        {/* Section 2: Settings */}
        <View
          style={[
            styles.card,
            {
              borderColor: palette.gridLine,
              backgroundColor: palette.paperBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
            {g.sectionSettingsTitle}
          </Text>

          {[
            { num: "1", title: g.setting1Title, desc: g.setting1Desc },
            {
              num: "2",
              title: g.setting2Title,
              desc: formatPdfText(g.setting2Desc, { paperName }),
            },
            { num: "3", title: g.setting3Title, desc: g.setting3Desc },
          ].map((item) => (
            <View key={item.num} style={styles.settingItem}>
              <View
                style={[
                  styles.settingNum,
                  { backgroundColor: palette.accent },
                ]}
              >
                <Text
                  style={[styles.settingNumText, { color: palette.headerInk }]}
                >
                  {item.num}
                </Text>
              </View>
              <View style={styles.settingBody}>
                <Text style={[styles.settingTitle, { color: palette.ink }]}>
                  {item.title}
                </Text>
                <Text style={[styles.settingDesc, { color: palette.mutedInk }]}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Section 3: Recommended Paper */}
        <View
          style={[
            styles.card,
            {
              borderColor: palette.gridLine,
              backgroundColor: palette.subtleBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
            {g.sectionPaperTitle}
          </Text>
          <View style={styles.rowTwoCol}>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: palette.gridLine,
                  backgroundColor: palette.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: palette.accent }]}>
                {g.paperPosterTitle}
              </Text>
              <Text style={[styles.boxDesc, { color: palette.ink }]}>
                {g.paperPosterDesc}
              </Text>
            </View>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: palette.gridLine,
                  backgroundColor: palette.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: palette.accent }]}>
                {g.paperMonthlyTitle}
              </Text>
              <Text style={[styles.boxDesc, { color: palette.ink }]}>
                {g.paperMonthlyDesc}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Checklist */}
        <View
          style={[
            styles.card,
            {
              borderColor: palette.gridLine,
              backgroundColor: palette.paperBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.headerBg }]}>
            {g.checklistTitle}
          </Text>
          {[
            g.check1,
            formatPdfText(g.check2, { paperName }),
            g.check3,
            g.check4,
          ].map((text, idx) => (
            <View key={idx} style={styles.checkRow}>
              <AreaShapeIcon
                shape="square"
                color={palette.accent}
                size={8}
              />
              <Text style={[styles.checkText, { color: palette.ink }]}>
                {text}
              </Text>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: palette.gridLine }]}>
          <Text style={[styles.footerNote, { color: palette.mutedInk }]}>
            {g.footerNote}
          </Text>
          <Text style={[styles.pageNum, { color: palette.headerBg }]}>
            14 / 14
          </Text>
        </View>
      </View>
    </Page>
  );
}
