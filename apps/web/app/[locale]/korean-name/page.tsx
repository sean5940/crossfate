/**
 * 생일로 받는 한국 이름이다. 글이 있는 언어(`KOREAN_NAME_LOCALES`)에만 있고 다른 언어는 404 다.
 * `n` 은 이름 번호, `c` 는 카드 모양 번호다. 생일은 주소에 싣지 않는다. 대표 주소는 늘 둘이 없는 주소다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { KoreanNamePage } from "@/components/korean-name/KoreanNamePage";
import { koreanNameCopy } from "@/content/korean-name";
import { isKoreanNameLocale } from "@/i18n/korean-name-locales";
import { pageContext } from "@/i18n/server";
import { readSentCard } from "@/lib/korean-name/address";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params, searchParams }: PageProps) {
  const { locale } = await pageContext(params);
  if (!isKoreanNameLocale(locale)) notFound();
  return { locale, sent: readSentCard(await searchParams) };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await resolve(props);
  return koreanNameCopy(locale).seo;
}

export default async function Page(props: PageProps): Promise<JSX.Element> {
  const { locale, sent } = await resolve(props);
  return <KoreanNamePage locale={locale} sent={sent} />;
}
