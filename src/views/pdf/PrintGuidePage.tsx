import React from "react";
import { Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { resolveTheme } from "@/core/palettes";
import type { PaletteId, PaperSize } from "@/models/schemas/common.schema";
import { PDF_FONT_FAMILY } from "./fonts";
import { formatPdfText, type PdfCopy } from "./pdf-copy";
import { AreaShapeIcon } from "./shapes";

export interface PrintGuidePageProps {
  paperSize: PaperSize;
  paletteId: PaletteId;
  primaryColor?: string;
  accentColor?: string;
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
  primaryColor,
  accentColor,
  copy,
}: PrintGuidePageProps) {
  const spec = getPaperSpec(paperSize, "portrait");
  const M = spec.safeMarginPt;
  const theme = resolveTheme(paletteId, {
    primary_color: primaryColor,
    accent_color: accentColor,
  });
  const paperName = copy.paperNames[paperSize];
  const g = copy.pdf.printGuide;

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
          width: spec.printablePt.width,
          height: spec.printablePt.height,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <Text style={[styles.kicker, { color: theme.headerMuted }]}>
            {g.kicker}
          </Text>
          <Text style={[styles.title, { color: theme.headerInk }]}>
            {g.title}
          </Text>
          <Text style={[styles.subtitle, { color: theme.headerMuted }]}>
            {g.subtitle}
          </Text>
          <View
            style={[
              styles.headerAccentStrip,
              { backgroundColor: theme.accent },
            ]}
          />
        </View>

        <View
          style={[
            styles.card,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.subtleBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
            {g.sectionSpecsTitle}
          </Text>
          <View style={styles.rowTwoCol}>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: theme.gridLine,
                  backgroundColor: theme.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: theme.headerBg }]}>
                {g.specPosterLabel}
              </Text>
              <Text style={[styles.boxDesc, { color: theme.ink }]}>
                {g.specPosterValue}
              </Text>
            </View>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: theme.gridLine,
                  backgroundColor: theme.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: theme.headerBg }]}>
                {g.specMonthlyLabel}
              </Text>
              <Text style={[styles.boxDesc, { color: theme.ink }]}>
                {formatPdfText(g.specMonthlyValue, { paperName })}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.paperBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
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
                style={[styles.settingNum, { backgroundColor: theme.accent }]}
              >
                <Text
                  style={[styles.settingNumText, { color: theme.accentInk }]}
                >
                  {item.num}
                </Text>
              </View>
              <View style={styles.settingBody}>
                <Text style={[styles.settingTitle, { color: theme.ink }]}>
                  {item.title}
                </Text>
                <Text style={[styles.settingDesc, { color: theme.mutedInk }]}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.card,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.subtleBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
            {g.sectionPaperTitle}
          </Text>
          <View style={styles.rowTwoCol}>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: theme.gridLine,
                  backgroundColor: theme.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: theme.accent }]}>
                {g.paperPosterTitle}
              </Text>
              <Text style={[styles.boxDesc, { color: theme.ink }]}>
                {g.paperPosterDesc}
              </Text>
            </View>
            <View
              style={[
                styles.colBox,
                {
                  borderColor: theme.gridLine,
                  backgroundColor: theme.paperBg,
                },
              ]}
            >
              <Text style={[styles.boxLabel, { color: theme.accent }]}>
                {g.paperMonthlyTitle}
              </Text>
              <Text style={[styles.boxDesc, { color: theme.ink }]}>
                {g.paperMonthlyDesc}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              borderColor: theme.gridLine,
              backgroundColor: theme.paperBg,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.headerBg }]}>
            {g.checklistTitle}
          </Text>
          {[
            g.check1,
            formatPdfText(g.check2, { paperName }),
            g.check3,
            g.check4,
          ].map((text, idx) => (
            <View key={idx} style={styles.checkRow}>
              <AreaShapeIcon shape="square" color={theme.accent} size={8} />
              <Text style={[styles.checkText, { color: theme.ink }]}>
                {text}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.footer, { borderTopColor: theme.gridLine }]}>
          <Text style={[styles.footerNote, { color: theme.mutedInk }]}>
            {g.footerNote}
          </Text>
          <Text style={[styles.pageNum, { color: theme.headerBg }]}>
            14 / 14
          </Text>
        </View>
      </View>
    </Page>
  );
}
