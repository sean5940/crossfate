/** 한국어로 서로 부르는 말 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { whatToCallCopy } from "@/content/what-to-call";
import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function whatToCallPage(): PublicPage {
  const page = findPublicPage("what_to_call");
  if (!page) throw new Error("what_to_call 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function whatToCallMetadata(locale: WhatToCallLocale): Metadata {
  const page = whatToCallPage();
  const { seo } = whatToCallCopy(locale);
  return {
    title: publicPageTitle(page, locale),
    description: seo.description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, seo),
  };
}

export function whatToCallJsonLd(locale: WhatToCallLocale): readonly string[] {
  const page = whatToCallPage();
  const { seo, heading } = whatToCallCopy(locale);
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter((block) => block !== null);
}
