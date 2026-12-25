/** 49재와 삼우제 날짜(/jesa/49jae)다. 글이 있는 언어(`JESA_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { AfterDeathPage } from "@/components/jesa/AfterDeathPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isJesaLocale, type JesaLocale } from "@/i18n/jesa-locales";
import { pageContext } from "@/i18n/server";
import { jesaJsonLd, jesaMetadata } from "@/server/seo/jesa-head";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<JesaLocale> {
  const { locale } = await pageContext(params);
  if (!isJesaLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return jesaMetadata("jesa_49jae", await localeOf(props));
}

export default async function Jesa49jaeRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  // 고를 수 있는 날이 오늘까지라 요청마다 시계를 읽는다. 고른 날짜는 서버로 오지 않는다.
  await connection();
  return (
    <>
      {jesaJsonLd("jesa_49jae", locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <AfterDeathPage locale={locale} now={new Date()} />
    </>
  );
}
