// 한 달의 손 없는 날(/taekil/sonnal/2027-01). 켜진 언어마다 있고 목록 밖의 달은 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { SonnalMonthView } from "@/components/date-tools/SonnalMonthView";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { appLocaleOf, type AppLocale } from "@/i18n/config";
import { pageContext } from "@/i18n/server";
import { SONNAL_MONTHS, sonnalMonthOf, type SonnalMonth } from "@/lib/date-tools/sonnal";
import { sonnalJsonLd, sonnalMetadata, sonnalTitle } from "@/server/seo/sonnal-head";

type Params = { params: Promise<{ locale: string; month: string }> };

export function generateStaticParams(): { month: SonnalMonth }[] {
  return SONNAL_MONTHS.map((month) => ({ month }));
}

async function readParams(params: Params["params"]): Promise<{ locale: AppLocale; month: SonnalMonth }> {
  const { locale } = await pageContext(params);
  const month = sonnalMonthOf((await params).month);
  if (month === null) notFound();
  return { locale: appLocaleOf(locale), month };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, month } = await readParams(params);
  return sonnalMetadata(month, locale);
}

export default async function SonnalMonthPage({ params }: Params): Promise<JSX.Element> {
  const { locale, month } = await readParams(params);
  const ld = sonnalJsonLd(month, locale);
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <SonnalMonthView locale={locale} month={month} title={sonnalTitle(month, locale)} />
    </>
  );
}
