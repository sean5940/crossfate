/** 네 나라의 조심하는 해 쪽의 메타와 구조화 데이터다. 제목의 해가 때를 따라가 지금 때를 받는다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { carefulYearSeo } from "@/server/careful-year/view";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function carefulYearPage(): PublicPage {
  const page = findPublicPage("careful_year");
  if (!page) throw new Error("careful_year 가 공개 페이지 등록표에 없습니다");
  return page;
}

export function carefulYearMetadata(locale: CarefulYearLocale, now: Date): Metadata {
  const page = carefulYearPage();
  const { title, description } = carefulYearSeo(locale, now);
  return {
    title: publicPageTitle(page, locale, now),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title, description }),
  };
}

export function carefulYearJsonLd(locale: CarefulYearLocale, now: Date): readonly string[] {
  const page = carefulYearPage();
  const { description, heading } = carefulYearSeo(locale, now);
  return [webPageJsonLdBlock(page, locale, description, heading), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter((block) => block !== null);
}
