import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("common");
  const tMeta = await getTranslations("meta");

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
        {t("phaseBadge")}
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900">
        {t("brand")}
      </h1>
      <p className="mt-3 max-w-xl text-base text-neutral-600">
        {tMeta("description")}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/pdf-preview"
          className="rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          {t("openPreview")}
        </Link>
        <Link
          href="/"
          locale={locale === "es" ? "pt-BR" : "es"}
          className="rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
        >
          {locale === "es" ? "Ver em Português (BR)" : "Ver en Español"}
        </Link>
      </div>
    </main>
  );
}
