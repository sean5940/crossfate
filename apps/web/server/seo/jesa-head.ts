/** 제사상 차림, 제사 순서, 지방 쓰는 법의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { JESA_UPDATED, JIBANG_UPDATED } from "@/content/jesa/entry";
import { jesaPageTexts } from "@/content/jesa/page-texts";
import type { JesaPageKind, JesaTexts } from "@/content/jesa/seo";
import type { JibangLocale } from "@/i18n/jesa-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(kind: JesaPageKind, locale: JibangLocale): { page: PublicPage; texts: JesaTexts } {
  const page = findPublicPage(kind);
  const texts = jesaPageTexts(kind, locale);
  if (!page || !texts) throw new Error(`${kind} 의 ${locale} 판이 공개 페이지 등록표에 없습니다`);
  return { page, texts };
}

export function jesaMetadata(kind: JesaPageKind, locale: JibangLocale): Metadata {
  const { page, texts } = pageOf(kind, locale);
  const { description, shareTitle } = texts;
  return {
    title: publicPageTitle(page, locale),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: shareTitle, description }),
  };
}

export function jesaJsonLd(kind: JesaPageKind, locale: JibangLocale): readonly string[] {
  const { page, texts } = pageOf(kind, locale);
  const { heading, description } = texts;
  return [
    webPageJsonLdBlock(page, locale, description, heading, kind === "jesa_jibang" ? JIBANG_UPDATED[locale] : JESA_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}
