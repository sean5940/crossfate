/** 제사상 차림, 제사 순서, 지방 쓰는 법의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { JESA_UPDATED } from "@/content/jesa/entry";
import { jesaTexts, type JesaPageKind } from "@/content/jesa/seo";
import type { JesaLocale } from "@/i18n/jesa-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(kind: JesaPageKind): PublicPage {
  const page = findPublicPage(kind);
  if (!page) throw new Error(`${kind} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

export function jesaMetadata(kind: JesaPageKind, locale: JesaLocale): Metadata {
  const page = pageOf(kind);
  const { description, shareTitle } = jesaTexts(kind, locale);
  return {
    title: publicPageTitle(page, locale),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: shareTitle, description }),
  };
}

export function jesaJsonLd(kind: JesaPageKind, locale: JesaLocale): readonly string[] {
  const page = pageOf(kind);
  const { heading, description } = jesaTexts(kind, locale);
  return [
    webPageJsonLdBlock(page, locale, description, heading, JESA_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}
