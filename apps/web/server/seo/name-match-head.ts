/** 이름 궁합 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { NAME_MATCH_UPDATED, nameMatchCopy } from "@/content/name-match";
import type { NameMatchLocale } from "@/i18n/name-match-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function nameMatchPage(): PublicPage {
  const page = findPublicPage("name_match");
  if (!page) throw new Error("name_match 가 공개 페이지 등록표에 없습니다");
  return page;
}

export function nameMatchMetadata(locale: NameMatchLocale): Metadata {
  const page = nameMatchPage();
  const { seo } = nameMatchCopy(locale);
  return {
    title: publicPageTitle(page, locale),
    description: seo.description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: seo.shareTitle, description: seo.description }),
  };
}

export function nameMatchJsonLd(locale: NameMatchLocale): readonly string[] {
  const page = nameMatchPage();
  const { seo, title } = nameMatchCopy(locale);
  return [
    webPageJsonLdBlock(page, locale, seo.description, title, NAME_MATCH_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, title),
  ].filter((block) => block !== null);
}
