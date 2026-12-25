// 신살 하나의 뜻(/sinsal/<이름>). 글이 있는 언어(SINSAL_LOCALES)에만 있고 나머지는 404 다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { SinsalArticle } from "@/components/sinsal/SinsalArticle";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { isSinsalLocale, type SinsalLocale } from "@/i18n/sinsal-locales";
import { CARD_SLUGS, isCardSlug, type CardSlug } from "@/lib/sinsal/cards";
import { sinsalPath } from "@/lib/sinsal/paths";
import { sinsalJsonLd, sinsalMetadata } from "@/server/seo/sinsal-head";
import { absoluteUrl } from "@/server/seo/site-origin";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return CARD_SLUGS.map((slug) => ({ slug }));
}

async function resolve(params: Params["params"]): Promise<{ locale: SinsalLocale; slug: CardSlug }> {
  const { locale } = await pageContext(params);
  const { slug } = await params;
  if (!isSinsalLocale(locale) || !isCardSlug(slug)) notFound();
  return { locale, slug };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await resolve(params);
  return sinsalMetadata(slug, locale);
}

export default async function SinsalMeaningPage({ params }: Params): Promise<JSX.Element> {
  const { locale, slug } = await resolve(params);
  return (
    <>
      {sinsalJsonLd(slug, locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <SinsalArticle locale={locale} slug={slug} pageUrl={absoluteUrl(publicPath(locale, sinsalPath(slug)))} />
    </>
  );
}
