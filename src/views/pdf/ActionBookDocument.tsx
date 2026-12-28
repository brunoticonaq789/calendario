import React from "react";
import { Document, Page, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import type { CalendarGoalInput } from "@/core/calendar-engine";
import { getPaperSpec, mmToPt } from "@/core/paper-specs";
import { resolveTheme } from "@/core/palettes";
import { getDefaultYearMotto } from "@/core/quotes";
import { getTemplateById } from "@/core/templates";
import {
  LIFE_AREAS,
  type LifeArea,
  type Locale,
  type PaletteId,
  type PaperSize,
} from "@/models/schemas/common.schema";
import { PDF_FONT_FAMILY } from "./fonts";
import type { PdfCopy } from "./pdf-copy";
import { AreaShapeIcon } from "./shapes";
import { WatermarkOverlay } from "./Watermark";

export interface ActionBookDocumentProps {
  displayName: string;
  paperSize: PaperSize;
  paletteId: PaletteId;
  primaryColor?: string;
  accentColor?: string;
  yearMotto?: string;
  goals: readonly CalendarGoalInput[];
  copy: PdfCopy;
  isWatermark?: boolean;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  BOB: "Bs",
  USD: "$",
  BRL: "R$",
};

function parseGoalFinancialTarget(
  goal: CalendarGoalInput
): { amount: number; currency: string; formatted: string } | null {
  const cfg = goal.rule_config as Record<string, unknown> | undefined;
  if (!cfg) return null;
  const raw = cfg.target_amount ?? cfg.financial_target ?? cfg.amount;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return null;
  const currency =
    typeof cfg.currency === "string" ? cfg.currency.toUpperCase() : "USD";
  const sym = CURRENCY_SYMBOL[currency] ?? currency;
  const formatted = `${sym} ${num.toLocaleString("en-US", {
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  })}`;
  return { amount: num, currency, formatted };
}

const styles = StyleSheet.create({
  page: {
    fontFamily: PDF_FONT_FAMILY,
    position: "relative",
  },
  // Cover
  coverBox: {
    flex: 1,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    display: "flex",
    flexDirection: "column",
  },
  coverTop: {
    paddingHorizontal: mmToPt(12),
    paddingVertical: mmToPt(22),
    position: "relative",
  },
  coverAccentStrip: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: mmToPt(3.5),
  },
  coverKicker: {
    fontSize: 9.5,
    fontWeight: 700,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  coverTitle: {
    fontSize: 34,
    fontWeight: 700,
    lineHeight: 1.12,
    marginBottom: 10,
  },
  coverName: {
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 10,
  },
  coverMotto: {
    fontSize: 11,
    lineHeight: 1.45,
    maxWidth: "90%",
  },
  coverBody: {
    flex: 1,
    paddingHorizontal: mmToPt(12),
    paddingVertical: mmToPt(14),
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  statsGrid: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mmToPt(4),
  },
  statCard: {
    width: "48%",
    borderWidth: 0.85,
    borderRadius: 4,
    padding: mmToPt(5),
  },
  statValue: {
    fontSize: 28,
    fontWeight: 700,
  },
  statLabel: {
    fontSize: 8.5,
    fontWeight: 700,
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  coverFooter: {
    borderTopWidth: 0.8,
    paddingTop: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  coverFooterText: {
    fontSize: 8,
  },
  // Inner section headers
  sectionHeader: {
    borderRadius: 4,
    paddingHorizontal: mmToPt(6),
    paddingVertical: mmToPt(4.5),
    marginBottom: mmToPt(5),
    position: "relative",
    overflow: "hidden",
  },
  sectionHeaderStrip: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: mmToPt(1.5),
  },
  sectionKicker: {
    fontSize: 7.2,
    fontWeight: 700,
    letterSpacing: 1.3,
    textTransform: "uppercase",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    marginTop: 2,
  },
  // X-ray bar chart
  barRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },
  barLabelCol: {
    width: mmToPt(46),
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  barLabelText: {
    fontSize: 8.5,
    fontWeight: 700,
    marginLeft: 5,
  },
  barTrackCol: {
    flex: 1,
    marginHorizontal: 8,
  },
  barCountText: {
    width: mmToPt(14),
    textAlign: "right",
    fontSize: 9.5,
    fontWeight: 700,
  },
  noteCard: {
    borderWidth: 0.8,
    borderLeftWidth: 3,
    borderRadius: 3,
    padding: mmToPt(4.5),
    marginTop: mmToPt(5),
  },
  noteTitle: {
    fontSize: 8.5,
    fontWeight: 700,
    marginBottom: 3,
  },
  noteBody: {
    fontSize: 8,
    lineHeight: 1.45,
  },
  // Action cards
  areaBanner: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.2,
    paddingBottom: 4,
    marginTop: mmToPt(4),
    marginBottom: mmToPt(3.5),
  },
  areaBannerTitle: {
    fontSize: 11.5,
    fontWeight: 700,
    marginLeft: 6,
  },
  actionCard: {
    borderWidth: 0.8,
    borderLeftWidth: 3.5,
    borderRadius: 3,
    padding: mmToPt(4.2),
    marginBottom: mmToPt(4.2),
  },
  actionCardTop: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 6,
    marginBottom: 4,
  },
  actionTitle: {
    fontSize: 10.5,
    fontWeight: 700,
    flex: 1,
  },
  actionMetaWrap: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  moneyBadge: {
    fontSize: 7,
    fontWeight: 700,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 0.6,
  },
  actionMeta: {
    fontSize: 7.2,
    fontWeight: 700,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  subHeading: {
    fontSize: 7.3,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 5,
    marginBottom: 2.5,
  },
  whyText: {
    fontSize: 8,
    lineHeight: 1.38,
  },
  tacticRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 2.5,
  },
  tacticBullet: {
    fontSize: 7.6,
    fontWeight: 700,
    width: 14,
  },
  tacticText: {
    fontSize: 7.6,
    lineHeight: 1.35,
    flex: 1,
  },
  writeLine: {
    borderBottomWidth: 0.6,
    height: 15,
    marginBottom: 2,
  },
  // Quarterly Review
  quarterBox: {
    flex: 1,
    borderWidth: 0.85,
    borderRadius: 4,
    padding: mmToPt(5),
    marginBottom: mmToPt(5),
    display: "flex",
    flexDirection: "column",
  },
  quarterHeader: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    paddingBottom: 5,
    marginBottom: 8,
  },
  quarterTitle: {
    fontSize: 13,
    fontWeight: 700,
  },
  quarterTag: {
    fontSize: 7.5,
    fontWeight: 700,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 2,
  },
  questionBlock: {
    marginBottom: 8,
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  questionLabel: {
    fontSize: 8.2,
    fontWeight: 700,
    marginBottom: 3,
  },
  pageFooter: {
    marginTop: "auto",
    borderTopWidth: 0.6,
    paddingTop: 4,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pageFooterText: {
    fontSize: 6.8,
  },
});

function formatGoalWhen(goal: CalendarGoalInput, locale: Locale): string {
  if (goal.kind === "milestone") {
    return goal.start_date ?? "2027";
  }
  if (goal.kind === "phase") {
    return `${goal.start_date ?? "2027-01-01"} → ${goal.end_date ?? "2027-12-31"}`;
  }
  const freq = goal.rule_config?.frequency;
  if (freq === "daily") {
    return locale === "es" ? "Todos los días" : "Todos os dias";
  }
  if (freq === "monthly") {
    return locale === "es"
      ? `Día ${goal.rule_config?.dayOfMonth ?? 1} de cada mes`
      : `Dia ${goal.rule_config?.dayOfMonth ?? 1} de cada mês`;
  }
  const dayNames =
    locale === "es"
      ? ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
      : ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const days = (goal.rule_config?.daysOfWeek ?? [])
    .map((d) => dayNames[d] ?? "")
    .filter(Boolean)
    .join(", ");
  return days || (locale === "es" ? "Semanal" : "Semanal");
}

function getKindStrategicTip(kind: CalendarGoalInput["kind"], locale: Locale): string {
  if (kind === "milestone") {
    return locale === "es"
      ? "Divide este hito en 3 entregables con fechas previas y reserva un bloque de revisión una semana antes."
      : "Divida este marco em 3 entregas com datas prévias e reserve uma revisão uma semana antes.";
  }
  if (kind === "phase") {
    return locale === "es"
      ? "Protege un bloque semanal fijo durante toda la fase y revisa cada domingo si mantienes el ritmo."
      : "Proteja um bloco semanal fixo durante toda a fase e revise todo domingo se o ritmo está sustentável.";
  }
  return locale === "es"
    ? "Asocia este hábito a una rutina existente y aplica la regla de nunca fallar dos veces seguidas."
    : "Associe este hábito a uma rotina já existente e use a regra de nunca falhar duas vezes seguidas.";
}

export function ActionBookDocument({
  displayName,
  paperSize,
  paletteId,
  primaryColor,
  accentColor,
  yearMotto,
  goals,
  copy,
  isWatermark = false,
}: ActionBookDocumentProps) {
  const spec = getPaperSpec(paperSize, "portrait");
  const M = spec.safeMarginPt;
  const theme = resolveTheme(paletteId, {
    primary_color: primaryColor,
    accent_color: accentColor,
  });
  const isEs = copy.locale === "es";
  const safeName = displayName.trim() || copy.brand;
  const effectiveMotto = yearMotto?.trim() || getDefaultYearMotto(copy.locale);
  const bookTitle = isEs ? "Mi Plan de Acción 2027" : "Meu Plano de Ação 2027";

  const countsByArea: Record<LifeArea, number> = {
    health: 0,
    career: 0,
    finance: 0,
    relationships: 0,
    growth: 0,
    creativity: 0,
  };
  const totalsByCurrency: Record<string, number> = {};

  for (const g of goals) {
    countsByArea[g.area] += 1;
    const fin = parseGoalFinancialTarget(g);
    if (fin) {
      totalsByCurrency[fin.currency] =
        (totalsByCurrency[fin.currency] ?? 0) + fin.amount;
    }
  }

  const currencySummaries = Object.entries(totalsByCurrency).map(
    ([code, total]) => {
      const sym = CURRENCY_SYMBOL[code] ?? code;
      return `${sym} ${total.toLocaleString("en-US", {
        maximumFractionDigits: total % 1 === 0 ? 0 : 2,
      })} (${code})`;
    }
  );

  const activeAreasCount = LIFE_AREAS.filter((a) => countsByArea[a] > 0).length;
  const emptyAreas = LIFE_AREAS.filter((a) => countsByArea[a] === 0);
  const milestoneCount = goals.filter((g) => g.kind === "milestone").length;
  const habitCount = goals.filter((g) => g.kind === "habit").length;
  const maxAreaCount = Math.max(1, ...Object.values(countsByArea));

  const areasWithGoals = LIFE_AREAS.filter((a) => countsByArea[a] > 0);
  const quarterReviews = [
    {
      code: "Q1",
      title: copy.quarters.q1,
      focus: isEs ? "Arranque y enfoque" : "Início e foco",
      q1: isEs
        ? "¿Qué metas y hábitos lograron despegar con naturalidad?"
        : "Quais metas e hábitos ganharam ritmo com naturalidade?",
      q2: isEs
        ? "¿Qué obstáculos frenaron mi progreso y cómo simplifico?"
        : "Quais obstáculos travaram o avanço e como simplificar?",
      q3: isEs ? "Mi ajuste principal para Q2:" : "Meu principal ajuste para o Q2:",
    },
    {
      code: "Q2",
      title: copy.quarters.q2,
      focus: isEs ? "Constancia" : "Constância",
      q1: isEs
        ? "¿Qué avance concreto de mitad de año me hace sentir orgulloso?"
        : "Qual avanço concreto de metade do ano mais me orgulha?",
      q2: isEs
        ? "¿Qué compromiso ya no aporta valor y puedo soltar?"
        : "Qual compromisso não faz mais sentido e posso soltar?",
      q3: isEs
        ? "Mi prioridad absoluta para el segundo semestre:"
        : "Minha prioridade absoluta para o segundo semestre:",
    },
    {
      code: "Q3",
      title: copy.quarters.q3,
      focus: isEs ? "Recalibración" : "Recalibração",
      q1: isEs
        ? "¿Qué áreas necesitan más energía antes del cierre anual?"
        : "Quais áreas precisam de mais atenção antes do fim do ano?",
      q2: isEs
        ? "¿Qué hábitos diarios ya se volvieron parte de mi identidad?"
        : "Quais hábitos diários já viraram parte da minha rotina?",
      q3: isEs ? "Los 3 cierres clave para Q4:" : "Os 3 fechamentos-chave para o Q4:",
    },
    {
      code: "Q4",
      title: copy.quarters.q4,
      focus: isEs ? "Cierre y celebración" : "Fechamento e celebração",
      q1: isEs
        ? "¿Qué logros del 2027 merecen una celebración real?"
        : "Quais conquistas de 2027 merecem uma celebração real?",
      q2: isEs
        ? "¿Qué aprendizaje clave me llevo para diseñar 2028?"
        : "Qual aprendizado levo para planejar 2028?",
      q3: isEs ? "Una palabra guía para mi próximo año:" : "Uma palavra-guia para o próximo ano:",
    },
  ];

  const barMaxWidthPt = mmToPt(92);

  return (
    <Document
      title={`${bookTitle} — ${safeName}`}
      author={copy.brand}
      creator="Calendario de Metas 2027"
      language={copy.locale}
    >
      {/* 1. Personalized Cover */}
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
          <View style={[styles.coverBox, { borderColor: theme.gridLine }]}>
            <View
              style={[styles.coverTop, { backgroundColor: theme.headerBg }]}
            >
              <Text style={[styles.coverKicker, { color: theme.headerMuted }]}>
                {copy.brand} · {paperSize === "letter" ? "LETTER" : "A4"}
              </Text>
              <Text style={[styles.coverTitle, { color: theme.headerInk }]}>
                {bookTitle}
              </Text>
              <Text style={[styles.coverName, { color: theme.headerInk }]}>
                {safeName}
              </Text>
              <Text style={[styles.coverMotto, { color: theme.headerMuted }]}>
                “{effectiveMotto}”
              </Text>
              <View
                style={[
                  styles.coverAccentStrip,
                  { backgroundColor: theme.accent },
                ]}
              />
            </View>

            <View style={styles.coverBody}>
              <View>
                <Text
                  style={[
                    styles.subHeading,
                    { color: theme.headerBg, marginBottom: 10, fontSize: 8.5 },
                  ]}
                >
                  {isEs ? "Resumen de tu año" : "Resumo do seu ano"}
                </Text>

                <View style={styles.statsGrid}>
                  {[
                    {
                      value: goals.length,
                      label: isEs ? "Metas totales" : "Metas totais",
                    },
                    {
                      value: `${activeAreasCount} / 6`,
                      label: isEs ? "Áreas activas" : "Áreas ativas",
                    },
                    {
                      value: milestoneCount,
                      label: isEs ? "Hitos clave" : "Marcos-chave",
                    },
                    {
                      value: habitCount,
                      label: isEs ? "Hábitos activos" : "Hábitos ativos",
                    },
                  ].map((stat) => (
                    <View
                      key={stat.label}
                      style={[
                        styles.statCard,
                        {
                          borderColor: theme.gridLine,
                          backgroundColor: theme.subtleBg,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.statValue, { color: theme.headerBg }]}
                      >
                        {stat.value}
                      </Text>
                      <Text
                        style={[styles.statLabel, { color: theme.mutedInk }]}
                      >
                        {stat.label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View
                style={[styles.coverFooter, { borderTopColor: theme.gridLine }]}
              >
                <Text
                  style={[styles.coverFooterText, { color: theme.mutedInk }]}
                >
                  {isEs
                    ? "Guía impresa de ejecución · Tácticas y revisión Q1–Q4"
                    : "Guia impresso de execução · Táticas e revisão Q1–Q4"}
                </Text>
                <Text
                  style={[
                    styles.coverFooterText,
                    { color: theme.headerBg, fontWeight: 700 },
                  ]}
                >
                  2027
                </Text>
              </View>
            </View>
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

      {/* 2. Year X-Ray (Pure SVG Bar Chart) */}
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
          <View
            style={[styles.sectionHeader, { backgroundColor: theme.headerBg }]}
          >
            <Text style={[styles.sectionKicker, { color: theme.headerMuted }]}>
              {isEs ? "Sección 1" : "Seção 1"}
            </Text>
            <Text style={[styles.sectionTitle, { color: theme.headerInk }]}>
              {isEs ? "Radiografía de tu año 2027" : "Radiografia do seu ano 2027"}
            </Text>
            <View
              style={[
                styles.sectionHeaderStrip,
                { backgroundColor: theme.accent },
              ]}
            />
          </View>

          <Text
            style={{
              fontSize: 9,
              color: theme.mutedInk,
              marginBottom: mmToPt(6),
              lineHeight: 1.45,
            }}
          >
            {isEs
              ? "Esta distribución muestra cuántas metas asignaste a cada una de las 6 áreas de vida. Un buen año busca equilibrio realista, no perfección en todo a la vez."
              : "Esta distribuição mostra quantas metas você dedicou a cada uma das 6 áreas da vida. Um bom ano busca equilíbrio realista, não perfeição em tudo ao mesmo tempo."}
          </Text>

          <View
            style={{
              borderWidth: 0.85,
              borderColor: theme.gridLine,
              borderRadius: 4,
              padding: mmToPt(6),
              backgroundColor: theme.paperBg,
            }}
          >
            {LIFE_AREAS.map((area) => {
              const count = countsByArea[area];
              const visual = theme.areas[area];
              const barW =
                count > 0
                  ? Math.max(mmToPt(4), (count / maxAreaCount) * barMaxWidthPt)
                  : 0;

              return (
                <View key={area} style={styles.barRow}>
                  <View style={styles.barLabelCol}>
                    <AreaShapeIcon
                      shape={visual.shape}
                      color={visual.color}
                      size={9}
                    />
                    <Text style={[styles.barLabelText, { color: theme.ink }]}>
                      {copy.areas[area]}
                    </Text>
                  </View>

                  <View style={styles.barTrackCol}>
                    <Svg
                      width={barMaxWidthPt}
                      height={16}
                      viewBox={`0 0 ${barMaxWidthPt} 16`}
                    >
                      <Rect
                        x={0}
                        y={2}
                        width={barMaxWidthPt}
                        height={12}
                        rx={3}
                        fill="#F1F3F2"
                      />
                      {barW > 0 ? (
                        <Rect
                          x={0}
                          y={2}
                          width={barW}
                          height={12}
                          rx={3}
                          fill={visual.color}
                        />
                      ) : null}
                    </Svg>
                  </View>

                  <Text style={[styles.barCountText, { color: visual.color }]}>
                    {count}
                  </Text>
                </View>
              );
            })}
          </View>

          {currencySummaries.length > 0 ? (
            <View
              style={[
                styles.noteCard,
                {
                  borderColor: theme.gridLine,
                  borderLeftColor: theme.areas.finance.color,
                  backgroundColor: theme.areas.finance.tintBg,
                },
              ]}
            >
              <Text style={[styles.noteTitle, { color: theme.headerBg }]}>
                {isEs
                  ? "Total de metas financieras registradas"
                  : "Total de metas financeiras registradas"}
              </Text>
              <Text style={[styles.noteBody, { color: theme.ink }]}>
                {currencySummaries.join(" · ")}
              </Text>
            </View>
          ) : null}

          {emptyAreas.length > 0 ? (
            <View
              style={[
                styles.noteCard,
                {
                  borderColor: theme.gridLine,
                  borderLeftColor: theme.accent,
                  backgroundColor: theme.accentTint,
                },
              ]}
            >
              <Text style={[styles.noteTitle, { color: theme.headerBg }]}>
                {isEs
                  ? "Nota constructiva de equilibrio"
                  : "Nota construtiva de equilíbrio"}
              </Text>
              <Text style={[styles.noteBody, { color: theme.ink }]}>
                {isEs
                  ? `Las siguientes áreas están en 0: ${emptyAreas
                    .map((a) => copy.areas[a])
                    .join(", ")}. Si es una decisión intencional para proteger tu enfoque en 2027, ¡excelente! Si no, puedes agregar un solo hábito pequeño en el editor.`
                  : `As seguintes áreas estão em 0: ${emptyAreas
                    .map((a) => copy.areas[a])
                    .join(", ")}. Se for uma escolha intencional para manter foco em 2027, excelente! Caso contrário, experimente incluir um único hábito simples.`}
              </Text>
            </View>
          ) : (
            <View
              style={[
                styles.noteCard,
                {
                  borderColor: theme.gridLine,
                  borderLeftColor: theme.headerBg,
                  backgroundColor: theme.subtleBg,
                },
              ]}
            >
              <Text style={[styles.noteTitle, { color: theme.headerBg }]}>
                {isEs ? "Mapa anual equilibrado" : "Mapa anual equilibrado"}
              </Text>
              <Text style={[styles.noteBody, { color: theme.ink }]}>
                {isEs
                  ? "Tienes presencia en las 6 áreas de vida. Cuida tu capacidad semanal y prioriza lo esencial en cada trimestre."
                  : "Você tem metas em todas as 6 áreas. Proteja sua energia semanal e priorize o essencial em cada trimestre."}
              </Text>
            </View>
          )}

          {/* Extra reflection lines */}
          <View
            style={[
              styles.noteCard,
              {
                borderColor: theme.gridLine,
                borderLeftColor: theme.headerBg,
                backgroundColor: theme.paperBg,
                marginTop: mmToPt(6),
                flex: 1,
              },
            ]}
          >
            <Text style={[styles.noteTitle, { color: theme.headerBg }]}>
              {isEs
                ? "Mi intención central para 2027"
                : "Minha intenção central para 2027"}
            </Text>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View
                key={i}
                style={[styles.writeLine, { borderBottomColor: theme.gridLine }]}
              />
            ))}
          </View>

          <View style={[styles.pageFooter, { borderTopColor: theme.gridLine }]}>
            <Text style={[styles.pageFooterText, { color: theme.mutedInk }]}>
              {bookTitle} · {safeName}
            </Text>
            <Text
              style={[
                styles.pageFooterText,
                { color: theme.headerBg, fontWeight: 700 },
              ]}
            >
              {isEs ? "Radiografía" : "Radiografia"}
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

      {/* 3. Action Cards grouped by area */}
      <Page
        size={{ width: spec.widthPt, height: spec.heightPt }}
        style={[
          styles.page,
          {
            backgroundColor: theme.paperBg,
            paddingTop: M,
            paddingRight: M,
            paddingBottom: M,
            paddingLeft: M,
          },
        ]}
      >
        <View
          fixed
          style={[
            styles.sectionHeader,
            { backgroundColor: theme.headerBg, marginBottom: mmToPt(4) },
          ]}
        >
          <Text style={[styles.sectionKicker, { color: theme.headerMuted }]}>
            {isEs ? "Sección 2" : "Seção 2"}
          </Text>
          <Text style={[styles.sectionTitle, { color: theme.headerInk }]}>
            {isEs ? "Fichas de acción por meta" : "Fichas de ação por meta"}
          </Text>
          <View
            style={[
              styles.sectionHeaderStrip,
              { backgroundColor: theme.accent },
            ]}
          />
        </View>

        {areasWithGoals.length === 0 ? (
          <Text style={{ fontSize: 9.5, color: theme.mutedInk, marginTop: 12 }}>
            {isEs
              ? "Aún no tienes metas registradas. Agrega tus metas en el editor para generar fichas personalizadas."
              : "Você ainda não registrou metas. Adicione metas no editor para gerar suas fichas personalizadas."}
          </Text>
        ) : (
          areasWithGoals.map((area) => {
            const visual = theme.areas[area];
            const areaGoals = goals.filter((g) => g.area === area);

            return (
              <View key={area}>
                <View
                  style={[
                    styles.areaBanner,
                    { borderBottomColor: visual.color },
                  ]}
                  minPresenceAhead={80}
                >
                  <AreaShapeIcon
                    shape={visual.shape}
                    color={visual.color}
                    size={10}
                  />
                  <Text
                    style={[styles.areaBannerTitle, { color: visual.color }]}
                  >
                    {copy.areas[area]} ({areaGoals.length})
                  </Text>
                </View>

                {areaGoals.map((goal) => {
                  const aiPlan = goal.rule_config?.ai_plan;
                  const template = getTemplateById(
                    goal.rule_config?.template_id
                  );
                  const whyText = goal.rule_config?.why?.trim();
                  const finTarget = parseGoalFinancialTarget(goal);

                  return (
                    <View
                      key={goal.id}
                      wrap={false}
                      style={[
                        styles.actionCard,
                        {
                          borderColor: theme.gridLine,
                          borderLeftColor: visual.color,
                          backgroundColor: theme.paperBg,
                        },
                      ]}
                    >
                      <View style={styles.actionCardTop}>
                        <Text
                          style={[styles.actionTitle, { color: theme.ink }]}
                        >
                          {goal.title}
                        </Text>
                        <View style={styles.actionMetaWrap}>
                          {finTarget ? (
                            <Text
                              style={[
                                styles.moneyBadge,
                                {
                                  color: visual.color,
                                  borderColor: visual.color,
                                  backgroundColor: visual.tintBg,
                                },
                              ]}
                            >
                              {finTarget.formatted}
                            </Text>
                          ) : null}
                          <Text
                            style={[
                              styles.actionMeta,
                              {
                                backgroundColor: visual.tintBg,
                                color: visual.color,
                              },
                            ]}
                          >
                            {copy.kinds[goal.kind]} ·{" "}
                            {formatGoalWhen(goal, copy.locale)}
                          </Text>
                        </View>
                      </View>

                      <Text
                        style={[styles.subHeading, { color: theme.headerBg }]}
                      >
                        {isEs ? "¿Por qué me importa?" : "Por que isso importa?"}
                      </Text>
                      {whyText ? (
                        <Text style={[styles.whyText, { color: theme.ink }]}>
                          {whyText}
                        </Text>
                      ) : (
                        <View
                          style={[
                            styles.writeLine,
                            { borderBottomColor: theme.gridLine, height: 13 },
                          ]}
                        />
                      )}

                      {aiPlan ? (
                        <>
                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs
                              ? "Tácticas personalizadas"
                              : "Táticas personalizadas"}
                          </Text>
                          {aiPlan.tactics.map((step, idx) => (
                            <View key={`t-${idx}`} style={styles.tacticRow}>
                              <Text
                                style={[
                                  styles.tacticBullet,
                                  { color: visual.color },
                                ]}
                              >
                                {idx + 1}.
                              </Text>
                              <Text
                                style={[
                                  styles.tacticText,
                                  { color: theme.ink },
                                ]}
                              >
                                {step}
                              </Text>
                            </View>
                          ))}

                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs ? "3 primeros pasos" : "3 primeiros passos"}
                          </Text>
                          {aiPlan.first_steps.map((step, idx) => (
                            <View key={`fs-${idx}`} style={styles.tacticRow}>
                              <Text
                                style={[
                                  styles.tacticBullet,
                                  { color: theme.accent },
                                ]}
                              >
                                •
                              </Text>
                              <Text
                                style={[
                                  styles.tacticText,
                                  { color: theme.ink },
                                ]}
                              >
                                {step}
                              </Text>
                            </View>
                          ))}

                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs
                              ? "Plan B si me desvío"
                              : "Plano B se eu sair do ritmo"}
                          </Text>
                          <Text style={[styles.whyText, { color: theme.ink }]}>
                            {aiPlan.plan_b}
                          </Text>
                        </>
                      ) : template ? (
                        <>
                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs
                              ? "Tácticas concretas de ejecución"
                              : "Táticas concretas de execução"}
                          </Text>
                          {template.tactics[copy.locale].map((step, idx) => (
                            <View key={idx} style={styles.tacticRow}>
                              <Text
                                style={[
                                  styles.tacticBullet,
                                  { color: visual.color },
                                ]}
                              >
                                {idx + 1}.
                              </Text>
                              <Text
                                style={[
                                  styles.tacticText,
                                  { color: theme.ink },
                                ]}
                              >
                                {step}
                              </Text>
                            </View>
                          ))}
                        </>
                      ) : (
                        <>
                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs ? "Guía estratégica" : "Guia estratégico"}
                          </Text>
                          <Text
                            style={[styles.whyText, { color: theme.mutedInk }]}
                          >
                            {getKindStrategicTip(goal.kind, copy.locale)}
                          </Text>

                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs ? "3 primeros pasos" : "3 primeiros passos"}
                          </Text>
                          {[0, 1, 2].map((i) => (
                            <View
                              key={i}
                              style={[
                                styles.writeLine,
                                {
                                  borderBottomColor: theme.gridLine,
                                  height: 13,
                                },
                              ]}
                            />
                          ))}

                          <Text
                            style={[
                              styles.subHeading,
                              { color: theme.headerBg },
                            ]}
                          >
                            {isEs
                              ? "Plan B si me desvío"
                              : "Plano B se eu sair do ritmo"}
                          </Text>
                          <View
                            style={[
                              styles.writeLine,
                              { borderBottomColor: theme.gridLine, height: 13 },
                            ]}
                          />
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })
        )}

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

      {/* 4. Quarterly Reviews Q1–Q4 (2 quarters per page = 2 clean pages) */}
      {[quarterReviews.slice(0, 2), quarterReviews.slice(2, 4)].map(
        (pair, pageIdx) => (
          <Page
            key={pageIdx}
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
              <View
                style={[
                  styles.sectionHeader,
                  { backgroundColor: theme.headerBg },
                ]}
              >
                <Text
                  style={[styles.sectionKicker, { color: theme.headerMuted }]}
                >
                  {isEs ? "Sección 3 · Seguimiento" : "Seção 3 · Acompanhamento"}
                </Text>
                <Text style={[styles.sectionTitle, { color: theme.headerInk }]}>
                  {isEs
                    ? `Revisión Trimestral (${pageIdx === 0 ? "Q1 & Q2" : "Q3 & Q4"})`
                    : `Revisão Trimestral (${pageIdx === 0 ? "Q1 & Q2" : "Q3 & Q4"})`}
                </Text>
                <View
                  style={[
                    styles.sectionHeaderStrip,
                    { backgroundColor: theme.accent },
                  ]}
                />
              </View>

              {pair.map((qr, qIdx) => {
                const isAccent = qIdx % 2 === 1;
                return (
                  <View
                    key={qr.code}
                    style={[
                      styles.quarterBox,
                      {
                        borderColor: theme.gridLine,
                        backgroundColor: theme.paperBg,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.quarterHeader,
                        {
                          borderBottomColor: isAccent
                            ? theme.accent
                            : theme.headerBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.quarterTitle,
                          {
                            color: isAccent ? theme.accent : theme.headerBg,
                          },
                        ]}
                      >
                        {qr.title}
                      </Text>
                      <Text
                        style={[
                          styles.quarterTag,
                          {
                            backgroundColor: isAccent
                              ? theme.accent
                              : theme.headerBg,
                            color: isAccent
                              ? theme.accentInk
                              : theme.headerInk,
                          },
                        ]}
                      >
                        {qr.focus}
                      </Text>
                    </View>

                    {[qr.q1, qr.q2, qr.q3].map((question, idx) => (
                      <View key={idx} style={styles.questionBlock}>
                        <Text
                          style={[styles.questionLabel, { color: theme.ink }]}
                        >
                          {question}
                        </Text>
                        <View
                          style={[
                            styles.writeLine,
                            { borderBottomColor: theme.gridLine },
                          ]}
                        />
                        <View
                          style={[
                            styles.writeLine,
                            { borderBottomColor: theme.gridLine },
                          ]}
                        />
                      </View>
                    ))}
                  </View>
                );
              })}

              <View
                style={[styles.pageFooter, { borderTopColor: theme.gridLine }]}
              >
                <Text
                  style={[styles.pageFooterText, { color: theme.mutedInk }]}
                >
                  {bookTitle} · {safeName}
                </Text>
                <Text
                  style={[
                    styles.pageFooterText,
                    { color: theme.headerBg, fontWeight: 700 },
                  ]}
                >
                  {pageIdx === 0 ? "Q1–Q2" : "Q3–Q4"}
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
        )
      )}
    </Document>
  );
}