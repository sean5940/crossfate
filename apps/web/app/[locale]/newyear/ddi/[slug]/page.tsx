import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearDdiSheet } from "@/components/newyear/NewyearDdiSheet";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";
import type { NewyearLocale } from "@/server/newyear/texts";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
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
  const description = newyearDdiPageDescription(slug, locale);
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

/** 띠별 2027 공개 쪽이다(ADR-0077 6절). 로그인과 입력 없이 열리고 검색에 잡힌다. */
export default async function NewyearDdiPage({ params }: { params: Params }) {
  const { locale, slug } = await ddiPageOf(params);
  const jsonLd = webPageJsonLdBlock(
    findPublicPage(`newyear_ddi:${slug}`),
    locale,
    newyearDdiPageDescription(slug, locale),
  );
  return (
    <NewyearFrame locale={locale} path={`/newyear/ddi/${slug}`}>
      {/* 다른 띠 쪽으로 옮기면 새로 본 쪽으로 센다. 그래서 띠마다 key 를 준다. 띠 이름은 보내지 않는다. */}
      <TrackOnMount key={`page:${slug}`} event="ddi_page_view" params={{ lang: locale }} />
      <TrackOnMount
        key={`content:${slug}`}
        event="newyear_content_view"
        params={{ surface: "ddi_page", lang: locale }}
      />
      {jsonLd === null ? null : <JsonLdScript json={jsonLd} />}
      <NewyearDdiSheet locale={locale} slug={slug} />
    </NewyearFrame>
  );
}
