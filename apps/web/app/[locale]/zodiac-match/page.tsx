/**
 * 띠 궁합 허브(/zodiac-match). 글이 있는 언어(`ZODIAC_MATCH_LOCALES`)에만 있고 다른 언어는 404 다.
 * `?a=6&b=9` 는 고른 두 띠의 번호다. 그 주소는 색인하지 않고 대표 주소는 늘 허브다. 띠 말고는 받지 않는다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { MatchHub } from "@/components/zodiac-match/MatchHub";
import { pageContext } from "@/i18n/server";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { readPair } from "@/lib/zodiac-match/address";
import { sentPairMetadata, zodiacMatchJsonLd, zodiacMatchMetadata } from "@/server/seo/zodiac-match-head";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params, searchParams }: PageProps) {
  const { locale } = await pageContext(params);
  if (!isZodiacMatchLocale(locale)) notFound();
  return { locale, sent: readPair(await searchParams) };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, sent } = await resolve(props);
  return sent === null ? zodiacMatchMetadata(null, locale) : sentPairMetadata(sent, locale);
}

export default async function ZodiacMatchPage(props: PageProps): Promise<JSX.Element> {
  const { locale, sent } = await resolve(props);
  const blocks = sent === null ? await zodiacMatchJsonLd(null, locale) : [];
  return (
    <>
      {blocks.map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <MatchHub locale={locale} sent={sent} />
    </>
  );
}
