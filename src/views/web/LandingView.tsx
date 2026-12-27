import { getTranslations } from "next-intl/server";
import { PRINT_PALETTES } from "@/core/palettes";
import { Link } from "@/i18n/navigation";
import { LIFE_AREAS, type Locale } from "@/models/schemas/common.schema";

export interface LandingViewProps {
  locale: Locale;
}

export async function LandingView({ locale }: LandingViewProps) {
  const t = await getTranslations({ locale, namespace: "landing" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const tAreas = await getTranslations({ locale, namespace: "areas" });
  const palette = PRINT_PALETTES.esmeralda_editorial;

  return (
    <div className="min-h-screen bg-[#f8f6f2] text-neutral-900">
      <header className="border-b border-neutral-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white"
              style={{ backgroundColor: palette.headerBg }}
            >
              27
            </span>
            <span className="text-sm font-bold tracking-tight sm:text-base">
              {tCommon("brand")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              locale={locale === "es" ? "pt-BR" : "es"}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
            >
              {tCommon("switchLanguage")}
            </Link>
            <Link
              href="/crear"
              className="rounded-md bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-900 sm:text-sm"
            >
              {t("ctaPrimary")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold text-emerald-900">
            {t("kicker")}
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-neutral-900 sm:text-5xl sm:leading-tight">
            {t("headline")}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-neutral-600 sm:text-lg">
            {t("subheadline")}
          </p>

          <div className="mt-8 flex flex-col items-center gap-3">
            <Link
              href="/crear"
              className="inline-flex items-center justify-center rounded-lg bg-emerald-800 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-900"
            >
              {t("ctaPrimary")}
            </Link>
            <p className="text-xs text-neutral-500">{t("ctaNote")}</p>
          </div>
        </section>

        {/* Areas strip */}
        <section className="mt-14 flex flex-wrap items-center justify-center gap-2.5">
          {LIFE_AREAS.map((area) => {
            const visual = palette.areas[area];
            return (
              <span
                key={area}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 shadow-xs"
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: visual.color }}
                />
                {tAreas(area)}
              </span>
            );
          })}
        </section>

        {/* 3 Features */}
        <section className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { title: t("features.f1Title"), desc: t("features.f1Desc"), num: "01" },
            { title: t("features.f2Title"), desc: t("features.f2Desc"), num: "02" },
            { title: t("features.f3Title"), desc: t("features.f3Desc"), num: "03" },
          ].map((feat) => (
            <div
              key={feat.num}
              className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs"
            >
              <span className="text-xs font-bold tracking-wider text-emerald-700">
                {feat.num}
              </span>
              <h2 className="mt-2 text-lg font-bold text-neutral-900">
                {feat.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {feat.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Specs box */}
        <section className="mt-14 rounded-xl border border-emerald-900/15 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                {t("specsTitle")}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-700">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700" />
                  <span>{t("spec1")}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700" />
                  <span>{t("spec2")}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700" />
                  <span>{t("spec3")}</span>
                </li>
              </ul>
            </div>

            <Link
              href="/crear"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              {t("ctaPrimary")}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white py-6 text-center text-xs text-neutral-500">
        {t("footer")}
      </footer>
    </div>
  );
}
