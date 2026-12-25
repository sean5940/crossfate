// 만세력·오늘의 일진·택일 페이지의 메타와 구조화 데이터(ADR-0081).
import type { Metadata } from "next";

import type { Stem } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import type { DateTool } from "@/lib/date-tools/entries";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { dateToolPageDescription, publicPageHeading, publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { dayCardPreview, sharePreview } from "./share-cards";

function pageOf(tool: DateTool): PublicPage {
  const page = findPublicPage(`date_tool:${tool}`);
  if (!page) throw new Error(`date_tool:${tool} 이 공개 페이지 등록표에 없습니다`);
  return page;
}

export function dateToolMetadata(tool: DateTool, locale: AppLocale): Metadata {
  const page = pageOf(tool);
  const title = publicPageTitle(page, locale);
  const description = dateToolPageDescription(tool, locale);
  return {
    title,
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title, description }),
  };
}

export function dateToolJsonLd(tool: DateTool, locale: AppLocale): ReturnType<typeof webPageJsonLdBlock> {
  return webPageJsonLdBlock(pageOf(tool), locale, dateToolPageDescription(tool, locale));
}

export function dateToolBreadcrumb(tool: DateTool, locale: AppLocale): string | null {
  const page = pageOf(tool);
  return breadcrumbJsonLdBlock(page, locale, getMessages(locale).ui.meta.brand, publicPageHeading(page, locale));
}

/** 일간 카드로 연 만세력이다. 대표 주소는 만세력 그대로 두고 카드 주소 열 개는 색인하지 않는다. */
export function sharedDayMetadata(stem: Stem, locale: AppLocale): Metadata {
  const base = dateToolMetadata("manse", locale);
  return {
    ...base,
    robots: { index: false, follow: true },
    ...dayCardPreview(stem, locale, dateToolPageDescription("manse", locale)),
  };
}
