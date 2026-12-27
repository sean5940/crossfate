import type { Metadata } from "next";

import { newyearCopy, newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearDdiHub } from "@/components/newyear/NewyearDdiHub";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { ddiHubUpdated, loadDdiStories } from "@/server/newyear/ddi-story";
import { alternatesMetadata } from "@/server/seo/alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { newyearDdiHubPageDescription, newyearDdiHubPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";

type Params = Promise<{ locale: string }>;

const KEY = "newyear_ddi_index";

/** 인사말로 잇는 조각을 요청한 날짜로 켜고 끈다. 빌드 때 굳으면 철이 지나도 남는다. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await newyearPageLocale(params);
  const page = findPublicPage(KEY);
  const title = newyearDdiHubPageTitle(locale);
  const description = newyearDdiHubPageDescription(locale);
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

function jsonLdOf(locale: NewyearLocale): readonly string[] {
  const page = findPublicPage(KEY);
  if (page === null) return [];
  return [
    webPageJsonLdBlock(page, locale, newyearDdiHubPageDescription(locale), undefined, ddiHubUpdated(locale)),
    breadcrumbJsonLdBlock(page, locale, newyearCopy(locale).nav.home, newyearDdiCopy(locale).crumbList),
  ].filter((block) => block !== null);
}

/** 띠별 운세 모음이다. 누구에게나 같은 글이고 검색에 잡힌다. */
export default async function NewyearDdiHubPage({ params }: { params: Params }) {
  const locale = await newyearPageLocale(params);
  const stories = await loadDdiStories(locale);
  return (
    <NewyearFrame locale={locale} path="/newyear/ddi">
      {jsonLdOf(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NewyearDdiHub locale={locale} stories={stories} now={new Date()} />
    </NewyearFrame>
  );
}
