// 손 없는 날 쪽의 메타와 구조화 데이터. `slug` 가 null 이면 달 목록이다.
import type { Metadata } from "next";

import type { AppLocale } from "@/i18n/config";
import type { SonnalMonth } from "@/lib/date-tools/sonnal";

import { alternatesMetadata } from "./alternates";
import { webPageJsonLdBlock } from "./page-json-ld";
import { publicPageHeading, publicPageTitle, sonnalPageDescription } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(slug: SonnalMonth | null): PublicPage {
  const key = `sonnal:${slug ?? "index"}`;
  const page = findPublicPage(key);
  if (!page) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

export function sonnalTitle(slug: SonnalMonth | null, locale: AppLocale): string {
  return publicPageHeading(pageOf(slug), locale);
}

export function sonnalMetadata(slug: SonnalMonth | null, locale: AppLocale): Metadata {
  const page = pageOf(slug);
  const title = publicPageTitle(page, locale);
  const description = sonnalPageDescription(slug, locale);
  return {
    title,
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title, description }),
  };
}

export function sonnalJsonLd(slug: SonnalMonth | null, locale: AppLocale): ReturnType<typeof webPageJsonLdBlock> {
  return webPageJsonLdBlock(pageOf(slug), locale, sonnalPageDescription(slug, locale));
}
