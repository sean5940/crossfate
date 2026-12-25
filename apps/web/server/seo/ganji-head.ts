/** 육십갑자 표의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { GANJI_UPDATED, ganjiTexts } from "@/content/ganji/seo";
import type { GanjiLocale } from "@/i18n/ganji-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function ganjiPage(): PublicPage {
  const page = findPublicPage("ganji");
  if (!page) throw new Error("ganji 가 공개 페이지 등록표에 없습니다");
  return page;
}

export function ganjiMetadata(locale: GanjiLocale): Metadata {
  const page = ganjiPage();
  const { heading, description } = ganjiTexts(locale);
  return {
    title: publicPageTitle(page, locale),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: heading, description }),
  };
}

export function ganjiJsonLd(locale: GanjiLocale): readonly string[] {
  const page = ganjiPage();
  const { heading, description } = ganjiTexts(locale);
  return [
    webPageJsonLdBlock(page, locale, description, heading, GANJI_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}
