// 택일 페이지(/taekil). 켜진 언어마다 있고 꺼진 언어는 pageContext 가 404 로 보낸다(ADR-0081).
import type { Metadata } from "next";
import type { JSX } from "react";

import { DateToolPage } from "@/components/date-tools/DateToolPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { appLocaleOf } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { visitorCountry } from "@/lib/geo/visitor";
import { dateToolJsonLd, dateToolMetadata } from "@/server/seo/date-tool-head";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await pageContext(params);
  return dateToolMetadata("taekil", appLocaleOf(locale));
}

export default async function TaekilPage({ params }: Params): Promise<JSX.Element> {
  const { locale } = await pageContext(params);
  const appLocale = appLocaleOf(locale);
  const ld = dateToolJsonLd("taekil", appLocale);
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <DateToolPage tool="taekil" locale={appLocale} defaultCountry={await visitorCountry(appLocale)} />
    </>
  );
}
