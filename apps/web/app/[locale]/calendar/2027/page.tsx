// 2027년 한국 달력(/calendar/2027). 켜진 언어마다 있다. 첫 화면의 달이 오늘을 따라가 요청마다 그린다.
import type { Metadata } from "next";
import { connection } from "next/server";
import type { JSX } from "react";

import { CalendarSheet } from "@/components/calendar/CalendarSheet";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { appLocaleOf } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { calendarJsonLd, calendarMetadata } from "@/server/seo/calendar-head";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return calendarMetadata(appLocaleOf((await pageContext(params)).locale));
}

export default async function CalendarPage({ params }: Params): Promise<JSX.Element> {
  const locale = appLocaleOf((await pageContext(params)).locale);
  await connection();
  return (
    <>
      {calendarJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <CalendarSheet locale={locale} now={new Date()} />
    </>
  );
}
