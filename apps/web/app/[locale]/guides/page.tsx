import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GuideIndexList } from "@/components/guides/GuideIndexList";
import { enabledLocales, isEnabledLocale } from "@/i18n/config";
import { guidesOf } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { GUIDE_LANGS, isGuideLang, type GuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata } from "@/server/seo/alternates";
import { findPublicPage } from "@/server/seo/public-pages";
import { isIndexingReleased } from "@/server/seo/release";

type Params = { params: Promise<{ locale: string }> };

/** 표지가 꺼지면 목록 주소가 없다. 켜지면 글이 있는 한국어·영어 목록만 만든다. */
export const dynamicParams = false;

export function generateStaticParams(): { locale: string }[] {
  if (!isIndexingReleased()) return [];
  const enabled = enabledLocales();
  const articles = getGuideArticles();
  return GUIDE_LANGS.filter((l) => enabled.includes(l) && guidesOf(articles, l).length > 0).map((locale) => ({ locale }));
}

async function resolveLang(params: Params["params"]): Promise<GuideLang> {
  if (!isIndexingReleased()) notFound();
  const { locale } = await params;
  if (!isEnabledLocale(locale) || !isGuideLang(locale)) notFound();
  if (guidesOf(getGuideArticles(), locale).length === 0) notFound();
  return locale;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = await resolveLang(params);
  const page = findPublicPage("guide_index");
  return {
    title: GUIDE_UI_COPY[lang].indexTitle,
    alternates: page ? alternatesMetadata(page, lang) : undefined,
  };
}

export default async function GuideIndexPage({ params }: Params) {
  const lang = await resolveLang(params);
  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <GuideIndexList lang={lang} articles={guidesOf(getGuideArticles(), lang)} copy={GUIDE_UI_COPY[lang]} />
    </main>
  );
}
