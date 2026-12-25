/** 육십갑자 표(/ganji)다. 글이 있는 언어(`GANJI_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { GanjiPage } from "@/components/ganji/GanjiPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isGanjiLocale, type GanjiLocale } from "@/i18n/ganji-locales";
import { pageContext } from "@/i18n/server";
import { ganjiJsonLd, ganjiMetadata } from "@/server/seo/ganji-head";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<GanjiLocale> {
  const { locale } = await pageContext(params);
  if (!isGanjiLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return ganjiMetadata(await localeOf(props));
}

export default async function GanjiRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  // 처음 채우는 해와 올해·내년 줄이 날짜를 따라 바뀌어 요청마다 시계를 읽는다.
  await connection();
  return (
    <>
      {ganjiJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <GanjiPage locale={locale} now={new Date()} />
    </>
  );
}
