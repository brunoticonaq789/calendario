import { hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import type { RawLocaleMessages } from "@/views/pdf/pdf-copy";
import { PdfPreviewView } from "@/views/web/PdfPreviewView";

export default async function PdfPreviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  // Phase B dev inspection route — disabled in production.
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = (await getMessages()) as unknown as RawLocaleMessages;

  return <PdfPreviewView messages={messages} />;
}
