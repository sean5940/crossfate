import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GuideArticleView } from "@/components/guides/GuideArticleView";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { PageFrame } from "@/components/ui/PageFrame";
import { MatchEntry } from "@/components/zodiac-match/MatchEntry";
import { ZodiacEntry } from "@/components/zodiac/ZodiacEntry";
import { enabledLocales, isEnabledLocale } from "@/i18n/config";
import { relatedReadingFor } from "@/server/guides/cluster-related";
import { findGuide } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isGuideLang, type GuideArticle } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata, pageAlternates } from "@/server/seo/alternates";
import { articleJsonLd } from "@/server/seo/json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { isIndexingReleased } from "@/server/seo/release";
import { sharePreview } from "@/server/seo/share-cards";

type Params = { params: Promise<{ locale: string; slug: string }> };

/**
 * 표지가 꺼지면 글 주소가 없다. 켜지면 켜진 언어의 글만 만든다.
 * dynamicParams 를 false 로 두지 않는다(목록 페이지 주석과 같은 까닭). 없는 글은 resolveArticle 의 notFound 가 막는다.
 */

export function generateStaticParams(): { locale: string; slug: string }[] {
  if (!isIndexingReleased()) return [];
  const enabled = enabledLocales();
  return getGuideArticles()
    .filter((a) => enabled.includes(a.lang))
    .map((a) => ({ locale: a.lang, slug: a.slug }));
}

async function resolveArticle(params: Params["params"]): Promise<GuideArticle> {
  if (!isIndexingReleased()) notFound();
  const { locale, slug } = await params;
  if (!isEnabledLocale(locale) || !isGuideLang(locale)) notFound();
  const article = findGuide(getGuideArticles(), locale, slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const article = await resolveArticle(params);
  const page = findPublicPage(`guide:${article.slug}`);
  return {
    title: article.title,
    description: article.summary,
    alternates: page ? alternatesMetadata(page, article.lang) : undefined,
    ...sharePreview(page, article.lang, { title: article.title, description: article.summary }),
  };
}

export default async function GuideArticlePage({ params }: Params) {
  const article = await resolveArticle(params);
  const page = findPublicPage(`guide:${article.slug}`);
  if (!page) notFound();
  const { canonical } = pageAlternates(page, article.lang);

  return (
    <PageFrame locale={article.lang} pathname={`/guides/${article.slug}`}>
      <div data-cf-body="" className="pt-4">
        <JsonLdScript json={articleJsonLd({ article, canonical })} />
        <GuideArticleView
          article={article}
          copy={GUIDE_UI_COPY[article.lang]}
          related={relatedReadingFor({ kind: "guide", slug: article.slug }, article.lang)}
        />
        {/* 이어서 읽기 표는 해설 글끼리만 잇는다. 띠를 확인한 사람이 갈 곳은 그 아래에 따로 둔다. */}
        {article.slug === "zodiac-year-cutoff" ? <ZodiacEntry locale={article.lang} uxKey="ux.zodiac.guide.entry" className="mt-10" /> : null}
        {article.slug === "zodiac-year-cutoff" && <MatchEntry locale={article.lang} uxKey="ux.zodiac_match.01.guide_entry" className="mt-4" />}
      </div>
    </PageFrame>
  );
}
