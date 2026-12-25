/** 제사상 차림(/jesa/sang)이다. 글이 있는 언어(`JESA_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { SangPage } from "@/components/jesa/SangPage";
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
  return jesaMetadata("jesa_sang", await localeOf(props));
}

export default async function JesaSangRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  // 다음 설날과 추석이 날짜를 따라 바뀌어 요청마다 시계를 읽는다.
  await connection();
  return (
    <>
      {jesaJsonLd("jesa_sang", locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <SangPage locale={locale} now={new Date()} />
    </>
  );
}
