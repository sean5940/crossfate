/** 두 생일로 보는 사주 궁합 쪽의 메타와 구조화 데이터다. 저장된 궁합의 머리말은 그 화면이 따로 단다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { PAIR_MATCH_UPDATED, pairCopy } from "@/content/pair-match";
import type { MatchPageLocale } from "@/i18n/match-page-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pairPage(): PublicPage {
  const page = findPublicPage("pair_match");
  if (!page) throw new Error("두 생일 궁합 쪽이 공개 페이지 등록표에 없습니다");
  return page;
}

export function pairMatchMetadata(locale: MatchPageLocale): Metadata {
  const page = pairPage();
  const title = publicPageTitle(page, locale);
  const { description } = pairCopy(locale).seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function pairMatchJsonLd(locale: MatchPageLocale): readonly string[] {
  const { seo, heading } = pairCopy(locale);
  const page = pairPage();
  return [
    webPageJsonLdBlock(page, locale, seo.description, undefined, PAIR_MATCH_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}
