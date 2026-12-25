/** 띠 순서 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { zodiacCopy } from "@/content/zodiac";
import type { ZodiacLocale } from "@/i18n/zodiac-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function zodiacPage(): PublicPage {
  const page = findPublicPage("zodiac");
  if (!page) throw new Error("zodiac 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function zodiacMetadata(locale: ZodiacLocale): Metadata {
  const page = zodiacPage();
  const { seo } = zodiacCopy(locale);
  return {
    title: publicPageTitle(page, locale),
    description: seo.description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, seo),
  };
}

export function zodiacJsonLd(locale: ZodiacLocale): readonly string[] {
  const page = zodiacPage();
  const { seo, order } = zodiacCopy(locale);
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, order.title)].filter((block) => block !== null);
}
