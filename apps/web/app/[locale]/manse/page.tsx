// 만세력 페이지(/manse). 켜진 언어마다 있고 꺼진 언어는 pageContext 가 404 로 보낸다(ADR-0081).
import type { Metadata } from "next";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { appLocaleOf } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { parseSharedDay, SHARED_DAY_PARAM } from "@/lib/date-tools/shared-day";
import { visitorCountry } from "@/lib/geo/visitor";
import { dateToolBreadcrumb, dateToolJsonLd, dateToolMetadata, sharedDayMetadata } from "@/server/seo/date-tool-head";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

async function receivedDay(searchParams: PageProps["searchParams"]) {
  return parseSharedDay((await searchParams)?.[SHARED_DAY_PARAM]);
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await pageContext(params);
  const received = await receivedDay(searchParams);
  const app = appLocaleOf(locale);
  return received === null ? dateToolMetadata("manse", app) : sharedDayMetadata(received, app);
}

export default async function MansePage({ params, searchParams }: PageProps): Promise<JSX.Element> {
  const { locale } = await pageContext(params);
  const appLocale = appLocaleOf(locale);
  const blocks = [dateToolJsonLd("manse", appLocale), dateToolBreadcrumb("manse", appLocale)];
  return (
    <>
      {blocks.map((json) => (json ? <JsonLdScript key={json} json={json} /> : null))}
      <DateToolPage
        tool="manse"
        locale={appLocale}
        defaultCountry={await visitorCountry(appLocale)}
        received={await receivedDay(searchParams)}
      />
    </>
  );
}
