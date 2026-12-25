// 한국 이름은 어떻게 짓나(/en/korean-name/how). 글이 있는 언어(`KOREAN_NAME_INDEXED_LOCALES`)에만 있고 다른 언어는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { KoreanNameHow } from "@/components/korean-name/KoreanNameHow";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { isKoreanNameIndexedLocale, type KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { pageContext } from "@/i18n/server";
import { koreanNameHowMetadata, koreanNameJsonLd } from "@/server/seo/korean-name-head";

type Params = { params: Promise<{ locale: string }> };

async function localeOf({ params }: Params): Promise<KoreanNameIndexedLocale> {
  const { locale } = await pageContext(params);
  if (!isKoreanNameIndexedLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  return koreanNameHowMetadata(await localeOf(props));
}

export default async function Page(props: Params): Promise<JSX.Element> {
  const locale = await localeOf(props);
  return (
    <>
      {koreanNameJsonLd("korean_name_how", locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <KoreanNameHow locale={locale} />
    </>
  );
}
