/** 사주 계산 방법 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { methodCopy } from "@/content/method";
import type { MethodLocale } from "@/i18n/method-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function methodPage(): PublicPage {
  const page = findPublicPage("method");
  if (!page) throw new Error("사주 계산 방법이 공개 페이지 등록표에 없습니다");
  return page;
}

export function methodMetadata(locale: MethodLocale): Metadata {
  const page = methodPage();
  const { seo } = methodCopy(locale);
  return {
    title: publicPageTitle(page, locale),
    description: seo.description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, seo),
  };
}

export function methodJsonLd(locale: MethodLocale): readonly string[] {
  const page = methodPage();
  const { seo, heading } = methodCopy(locale);
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter((block) => block !== null);
}
