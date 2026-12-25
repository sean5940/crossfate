// 만세력·오늘의 일진·택일 페이지의 메타와 구조화 데이터(ADR-0081).
import type { Metadata } from "next";

import type { AppLocale } from "@/i18n/config";
import type { DateTool } from "@/lib/date-tools/entries";

import { alternatesMetadata } from "./alternates";
import { webPageJsonLdBlock } from "./page-json-ld";
import { dateToolPageDescription, publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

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
