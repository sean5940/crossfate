// 나이표·해 소개·삼재 쪽의 메타와 구조화 데이터다. 제목의 해가 지금 때를 따라가므로 요청마다 만든다.
import type { Metadata } from "next";

import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { birthYearPack } from "@/server/birth-year/packs";
import { birthYearSeo, type BirthYearPage } from "@/server/birth-year/view";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(page: BirthYearPage): PublicPage {
  const key = page.kind === "year" ? `year_info:${page.year}` : page.kind;
  const found = findPublicPage(key);
  if (!found) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return found;
}

export function birthYearMetadata(target: BirthYearPage, locale: BirthYearLocale, now: Date): Metadata {
  const page = pageOf(target);
  const { title, description } = birthYearSeo(locale, target, now);
  return {
    title,
    description,
    ...sharePreview(page, locale, { title, description }),
    alternates: alternatesMetadata(page, locale),
  };
}

/** WebPage 와 BreadcrumbList 블록이다. 색인을 열지 않은 빌드에서는 비어 있다. */
export function birthYearJsonLd(page: BirthYearPage, locale: BirthYearLocale, now: Date): readonly string[] {
  const registered = pageOf(page);
  const { heading, description } = birthYearSeo(locale, page, now);
  return [
    webPageJsonLdBlock(registered, locale, description, heading),
    breadcrumbJsonLdBlock(registered, locale, birthYearPack(locale).copy.nav.home, heading),
  ].filter((block) => block !== null);
}
