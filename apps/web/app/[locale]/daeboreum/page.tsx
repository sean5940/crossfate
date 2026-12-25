/** 2027년 정월대보름과 지역별 달 뜨는 시각(/daeboreum). 글이 있는 언어(`DAEBOREUM_LOCALES`)에만 있고 다른 언어는 404 다. 고른 지역은 서버로 오지 않는다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { DaeboreumPage } from "@/components/daeboreum/DaeboreumPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isDaeboreumLocale, type DaeboreumLocale } from "@/i18n/daeboreum-locales";
import { pageContext } from "@/i18n/server";
import { daeboreumJsonLd, daeboreumMetadata } from "@/server/seo/daeboreum-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<DaeboreumLocale> {
  // 그날과 다음 날에 첫 화면이 바뀐다. 빌드 때 굳으면 대보름이 지나도 옛 답이 남는다.
  await connection();
  const { locale } = await pageContext(params);
  if (!isDaeboreumLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return daeboreumMetadata(await localeOf(props));
}

export default async function DaeboreumRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {daeboreumJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <DaeboreumPage locale={locale} now={new Date()} />
    </>
  );
}
