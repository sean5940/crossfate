// 네 나라의 조심하는 해(/careful-year). 글이 있는 언어(CAREFUL_YEAR_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { CarefulYearPage } from "@/components/careful-year/CarefulYearPage";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isCarefulYearLocale, type CarefulYearLocale } from "@/i18n/careful-year-locales";
import { pageContext } from "@/i18n/server";
import { carefulYearJsonLd, carefulYearMetadata } from "@/server/seo/careful-year-head";

/** 제목의 해가 11월에 다음 해로 넘어가게 요청마다 그린다. */
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

async function localeOf({ params }: Params): Promise<CarefulYearLocale> {
  const { locale } = await pageContext(params);
  if (!isCarefulYearLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  return carefulYearMetadata(await localeOf(props), new Date());
}

export default async function Page(props: Params): Promise<JSX.Element> {
  const locale = await localeOf(props);
  await connection();
  const now = new Date();
  return (
    <>
      {carefulYearJsonLd(locale, now).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <CarefulYearPage locale={locale} now={now} />
    </>
  );
}
