import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GuideIndexList } from "@/components/guides/GuideIndexList";
import { GuideTopicPatches } from "@/components/guides/GuideTopicPatches";
import { PageFrame } from "@/components/ui/PageFrame";
import { PatchGrid } from "@/components/ui/Patch";
import { enabledLocales, isEnabledLocale } from "@/i18n/config";
import { guideIndexItems } from "@/server/guides/guide-index";
import { guidesOf } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { guideTopics } from "@/server/guides/guide-topics";
import { GUIDE_LANGS, isGuideLang, type GuideLang } from "@/server/guides/guide-types";
import { GUIDE_INDEX_DESCRIPTION, GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata } from "@/server/seo/alternates";
import { findPublicPage } from "@/server/seo/public-pages";
import { isIndexingReleased } from "@/server/seo/release";
import { sharePreview } from "@/server/seo/share-cards";

type Params = { params: Promise<{ locale: string }> };

/**
 * 표지가 꺼지면 목록 주소가 없다. 켜지면 글이 있는 언어의 목록만 만든다.
 * dynamicParams 를 false 로 두지 않는다. OpenNext 에 증분 캐시를 붙이지 않아 미리 만든 판을 찾지 못하면
 * 404 로 떨어진다(2026-11-01 운영). 없는 주소는 resolveLang 의 notFound 가 막는다.
 */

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
  const title = GUIDE_UI_COPY[lang].indexTitle;
  const description = GUIDE_INDEX_DESCRIPTION[lang];
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, lang) : undefined,
    ...sharePreview(page, lang, { title, description }),
  };
}

export default async function GuideIndexPage({ params }: Params) {
  const lang = await resolveLang(params);
  return (
    <PageFrame locale={lang} pathname="/guides">
      <div className="max-w-2xl pt-4">
        <PatchGrid columns={1}>
          <GuideIndexList lang={lang} articles={guideIndexItems(lang)} copy={GUIDE_UI_COPY[lang]} />
          <GuideTopicPatches lang={lang} topics={guideTopics(lang)} />
        </PatchGrid>
      </div>
    </PageFrame>
  );
}
