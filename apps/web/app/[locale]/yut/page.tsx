/** 도개걸윷모와 윷놀이 규칙, 바로 던지는 윷(/yut). 글이 있는 언어(`YUT_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { YutPage } from "@/components/yut/YutPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isYutLocale, type YutLocale } from "@/i18n/yut-locales";
import { pageContext } from "@/i18n/server";
import { yutJsonLd, yutMetadata } from "@/server/seo/yut-head";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function localeOf({ params }: PageProps): Promise<YutLocale> {
  // 「언제 노나」 의 첫 줄이 때마다 바뀐다. 빌드 때 굳으면 설날이 지나도 옛 답이 남는다.
  await connection();
  const { locale } = await pageContext(params);
  if (!isYutLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return yutMetadata(await localeOf(props));
}

export default async function YutRoute(props: PageProps): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {yutJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <YutPage locale={locale} now={new Date()} />
    </>
  );
}
