import type { LifeArea, Locale, PaperSize } from "@/models/schemas/common.schema";
import type { GoalKind } from "@/models/schemas/goal.schema";

export interface PdfCopy {
  readonly locale: Locale;
  readonly brand: string;
  readonly year: string;
  readonly months: Record<string, string>;
  readonly monthsShort: Record<string, string>;
  readonly weekdaysShort: Record<string, string>;
  readonly weekdaysMin: Record<string, string>;
  readonly quarters: {
    readonly q1: string;
    readonly q2: string;
    readonly q3: string;
    readonly q4: string;
  };
  readonly areas: Record<LifeArea, string>;
  readonly kinds: Record<GoalKind, string>;
  readonly paperNames: Record<PaperSize, string>;
  readonly pdf: {
    readonly posterSubtitle: string;
    readonly posterFooterNote: string;
    readonly qrCaption: string;
    readonly legendTitle: string;
    readonly monthlyBadge: string;
    readonly monthlyOverflowTitle: string;
    readonly monthlyNotesTitle: string;
    readonly monthlyNoOverflow: string;
    readonly dayPrefix: string;
    readonly watermarkText: string;
    readonly printGuide: {
      readonly kicker: string;
      readonly title: string;
      readonly subtitle: string;
      readonly sectionSpecsTitle: string;
      readonly specPosterLabel: string;
      readonly specPosterValue: string;
      readonly specMonthlyLabel: string;
      readonly specMonthlyValue: string;
      readonly sectionSettingsTitle: string;
      readonly setting1Title: string;
      readonly setting1Desc: string;
      readonly setting2Title: string;
      readonly setting2Desc: string;
      readonly setting3Title: string;
      readonly setting3Desc: string;
      readonly sectionPaperTitle: string;
      readonly paperPosterTitle: string;
      readonly paperPosterDesc: string;
      readonly paperMonthlyTitle: string;
      readonly paperMonthlyDesc: string;
      readonly checklistTitle: string;
      readonly check1: string;
      readonly check2: string;
      readonly check3: string;
      readonly check4: string;
      readonly footerNote: string;
    };
  };
}

export interface RawLocaleMessages {
  common: {
    brand: string;
    year: string;
    paperLetter: string;
    paperA4: string;
  };
  months: Record<string, string>;
  monthsShort: Record<string, string>;
  weekdaysShort: Record<string, string>;
  weekdaysMin: Record<string, string>;
  quarters: {
    q1: string;
    q2: string;
    q3: string;
    q4: string;
  };
  areas: Record<LifeArea, string>;
  kinds: Record<GoalKind, string>;
  pdf: PdfCopy["pdf"];
}

export function buildPdfCopy(
  locale: Locale,
  messages: RawLocaleMessages
): PdfCopy {
  return {
    locale,
    brand: messages.common.brand,
    year: messages.common.year,
    months: messages.months,
    monthsShort: messages.monthsShort,
    weekdaysShort: messages.weekdaysShort,
    weekdaysMin: messages.weekdaysMin,
    quarters: messages.quarters,
    areas: messages.areas,
    kinds: messages.kinds,
    paperNames: {
      letter: messages.common.paperLetter,
      a4: messages.common.paperA4,
    },
    pdf: messages.pdf,
  };
}

export function formatPdfText(
  template: string,
  values: Record<string, string | number>
): string {
  return Object.entries(values).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template
  );
}
