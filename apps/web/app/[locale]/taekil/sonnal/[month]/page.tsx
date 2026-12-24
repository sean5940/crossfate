// 한 달의 손 없는 날(/taekil/sonnal/2027-01). 한국어에만 있고 목록 밖의 달은 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { SonnalMonthView } from "@/components/date-tools/SonnalMonthView";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { pageContext } from "@/i18n/server";
import { SONNAL_MONTHS, sonnalMonthOf, type SonnalMonth } from "@/lib/date-tools/sonnal";
import { sonnalJsonLd, sonnalMetadata, sonnalTitle } from "@/server/seo/sonnal-head";

type Params = { params: Promise<{ locale: string; month: string }> };

export function generateStaticParams(): { month: SonnalMonth }[] {
  return SONNAL_MONTHS.map((month) => ({ month }));
}

async function monthOf(params: Params["params"]): Promise<SonnalMonth> {
  const { locale } = await pageContext(params);
  if (locale !== "ko") notFound();
  const month = sonnalMonthOf((await params).month);
  if (month === null) notFound();
  return month;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return sonnalMetadata(await monthOf(params));
}

export default async function SonnalMonthPage({ params }: Params): Promise<JSX.Element> {
  const month = await monthOf(params);
  const ld = sonnalJsonLd(month);
  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <SonnalMonthView month={month} title={sonnalTitle(month)} />
    </>
  );
}
