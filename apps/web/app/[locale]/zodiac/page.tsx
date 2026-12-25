// 띠 순서와 12간지 표(/zodiac). 글이 있는 언어(ZODIAC_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { ZodiacPage } from "@/components/zodiac/ZodiacPage";
import { pageContext } from "@/i18n/server";
import { isZodiacLocale, type ZodiacLocale } from "@/i18n/zodiac-locales";
import { zodiacJsonLd, zodiacMetadata } from "@/server/seo/zodiac-head";

/** 올해와 내년 표시가 해가 바뀌는 순간 넘어가게 요청마다 그린다. */
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }> };

async function localeOf({ params }: Params): Promise<ZodiacLocale> {
  const { locale } = await pageContext(params);
  if (!isZodiacLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  return zodiacMetadata(await localeOf(props));
}

export default async function Page(props: Params): Promise<JSX.Element> {
  const locale = await localeOf(props);
  await connection();
  return (
    <>
      {zodiacJsonLd(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <ZodiacPage locale={locale} now={new Date()} />
    </>
  );
}
