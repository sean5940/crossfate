import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { fillCopy, newyearCopy, newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { NewyearDdiSheet } from "@/components/newyear/NewyearDdiSheet";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";
import { DDI_STORY_UPDATED, joinSentences, loadDdiStory, type DdiStory } from "@/server/newyear/ddi-story";
import { newyearTexts, type NewyearLocale } from "@/server/newyear/texts";
import { alternatesMetadata } from "@/server/seo/alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { newyearDdiPageDescription, newyearDdiPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams(): { slug: DdiSlug }[] {
  return DDI_SLUGS.map((slug) => ({ slug }));
}

/** 꺼진 언어와 모르는 띠는 404 다. */
async function ddiPageOf(params: Params): Promise<{ locale: NewyearLocale; slug: DdiSlug }> {
  const locale = await newyearPageLocale(params);
  const { slug: raw } = await params;
  const slug = DDI_SLUGS.find((known) => known === raw);
  if (slug === undefined) notFound();
  return { locale, slug };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await ddiPageOf(params);
  const page = findPublicPage(`newyear_ddi:${slug}`);
  const title = newyearDdiPageTitle(slug, locale);
  const description = descriptionOf(slug, locale, await loadDdiStory(locale, slug));
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

/** 긴 글이 있으면 첫 화면의 답이 곧 설명이다. */
function descriptionOf(slug: DdiSlug, locale: NewyearLocale, story: DdiStory | null): string {
  return story === null ? newyearDdiPageDescription(slug, locale) : joinSentences(locale, story.lead);
}

function jsonLdOf(slug: DdiSlug, locale: NewyearLocale, story: DdiStory | null): readonly string[] {
  const page = findPublicPage(`newyear_ddi:${slug}`);
  if (page === null) return [];
  const { nav, result } = newyearCopy(locale);
  const name = fillCopy(result.ddiName, { name: newyearTexts(locale).ddiName(DDI_SLUGS.indexOf(slug)) });
  const updated = story === null ? undefined : DDI_STORY_UPDATED[locale];
  return [
    webPageJsonLdBlock(page, locale, descriptionOf(slug, locale, story), undefined, updated),
    breadcrumbJsonLdBlock(page, locale, nav.home, name, {
      page: findPublicPage("newyear_ddi_index"),
      name: newyearDdiCopy(locale).crumbList,
    }),
  ].filter((block) => block !== null);
}

/** 띠별 2027 공개 쪽이다(ADR-0077 6절). 로그인과 입력 없이 열리고 검색에 잡힌다. */
export default async function NewyearDdiPage({ params }: { params: Params }) {
  const { locale, slug } = await ddiPageOf(params);
  const story = await loadDdiStory(locale, slug);
  return (
    <NewyearFrame locale={locale} path={`/newyear/ddi/${slug}`}>
      {/* 다른 띠 쪽으로 옮기면 새로 본 쪽으로 센다. 그래서 띠마다 key 를 준다. 띠 이름은 보내지 않는다. */}
      <TrackOnMount key={`page:${slug}`} event="ddi_page_view" params={{ lang: locale }} />
      <TrackOnMount
        key={`content:${slug}`}
        event="newyear_content_view"
        params={{ surface: "ddi_page", lang: locale }}
      />
      {jsonLdOf(slug, locale, story).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NewyearDdiSheet locale={locale} slug={slug} story={story} />
    </NewyearFrame>
  );
}
