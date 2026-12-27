import { hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { calendarController } from "@/controllers/calendar.controller";
import { routing } from "@/i18n/routing";
import type { RawLocaleMessages } from "@/views/pdf/pdf-copy";
import { SharedCalendarView } from "@/views/web/SharedCalendarView";

export default async function SharedCalendarPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = (await getMessages()) as unknown as RawLocaleMessages;
  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://calendariometas2027.app";

  const result = await calendarController.getPublicCalendar(id);
  const calendar =
    result.status === 200 && "display_name" in result.body
      ? result.body
      : null;

  return (
    <SharedCalendarView
      calendar={calendar}
      messages={messages}
      locale={locale}
      appOrigin={appOrigin}
    />
  );
}
