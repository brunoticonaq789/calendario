import { hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import type { RawLocaleMessages } from "@/views/pdf/pdf-copy";
import { WizardView } from "@/views/web/WizardView";

export default async function CrearPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = (await getMessages()) as unknown as RawLocaleMessages;
  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://calendariometas2027.app";

  return (
    <WizardView messages={messages} locale={locale} appOrigin={appOrigin} />
  );
}
