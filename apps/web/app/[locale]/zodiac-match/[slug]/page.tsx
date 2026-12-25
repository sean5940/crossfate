// 띠 하나의 궁합(/zodiac-match/<띠>). 글이 있는 언어(ZODIAC_MATCH_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { SignSheet } from "@/components/zodiac-match/SignSheet";
import { pageContext } from "@/i18n/server";
import { isZodiacMatchLocale, type ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { branchOfSlug, DDI_SLUGS, ddiSlugOf, type DdiSlug } from "@/server/newyear/constants";
import { zodiacMatchJsonLd, zodiacMatchMetadata } from "@/server/seo/zodiac-match-head";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return DDI_SLUGS.map((slug) => ({ slug }));
}

async function resolve(params: Params["params"]): Promise<{ locale: ZodiacMatchLocale; slug: DdiSlug }> {
  const { locale } = await pageContext(params);
  const branch = branchOfSlug((await params).slug);
  if (!isZodiacMatchLocale(locale) || branch === null) notFound();
  return { locale, slug: ddiSlugOf(branch) };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await resolve(params);
  return zodiacMatchMetadata(slug, locale);
}

export default async function ZodiacSignMatchPage({ params }: Params): Promise<JSX.Element> {
  const { locale, slug } = await resolve(params);
  const blocks = await zodiacMatchJsonLd(slug, locale);
  return (
    <>
      {blocks.map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <SignSheet locale={locale} slug={slug} />
    </>
  );
}
