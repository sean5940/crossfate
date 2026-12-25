// 나이표·해 소개·삼재·해별 쪽의 메타와 구조화 데이터다. 제목의 해가 지금 때를 따라가므로 요청마다 만든다.
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import type { AbroadYearLocale, BirthYearLocale } from "@/i18n/birth-year-locales";
import { publicPath } from "@/i18n/public-path";
import { ageYearPath, INDEXED_AGE_YEARS } from "@/lib/birth-year/years";
import { abroadYearSeo } from "@/server/birth-year/abroad-view";
import { birthYearPack } from "@/server/birth-year/packs";
import { birthYearSeo, type BirthYearPage } from "@/server/birth-year/view";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview, signSharePreview } from "./share-cards";

type AgeYearPage = Extract<BirthYearPage, { kind: "age_year" }>;

/** 열리지만 검색에는 아직 내놓지 않는 해별 쪽이다. 등록표에 없다. */
function isUnlisted(page: BirthYearPage): page is AgeYearPage {
  return page.kind === "age_year" && !INDEXED_AGE_YEARS.includes(page.year);
}

function pageOf(page: BirthYearPage): PublicPage {
  const key = page.kind === "year" ? `year_info:${page.year}` : page.kind === "age_year" ? `age_year:${page.year}` : page.kind;
  const found = findPublicPage(key);
  if (!found) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return found;
}

export function birthYearMetadata(target: BirthYearPage, locale: BirthYearLocale, now: Date): Metadata {
  const { title, description } = birthYearSeo(locale, target, now);
  if (isUnlisted(target)) {
    const path = publicPath(locale, ageYearPath(target.year));
    return {
      title,
      description,
      ...signSharePreview(target.year, locale, { title, description }, path),
      robots: { index: false, follow: true },
    };
  }
  const page = pageOf(target);
  return {
    title,
    description,
    ...sharePreview(page, locale, { title, description }),
    alternates: alternatesMetadata(page, locale),
  };
}

function abroadPageOf(year: number): PublicPage {
  return pageOf({ kind: "year", year });
}

/** 해외 언어의 해 소개 쪽이다. 글이 해에 맞춰져 있어 제목이 지금 때를 따라가지 않는다. */
export function abroadYearMetadata(year: number, locale: AbroadYearLocale): Metadata {
  const { title, description } = abroadYearSeo(locale);
  const page = abroadPageOf(year);
  return {
    title,
    description,
    ...sharePreview(page, locale, { title, description }),
    alternates: alternatesMetadata(page, locale),
  };
}

export function abroadYearJsonLd(year: number, locale: AbroadYearLocale): readonly string[] {
  const { heading, description } = abroadYearSeo(locale);
  const page = abroadPageOf(year);
  return [
    webPageJsonLdBlock(page, locale, description, heading),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}

/** WebPage 와 BreadcrumbList 블록이다. 색인을 열지 않은 빌드와 색인하지 않는 쪽에서는 비어 있다. */
export function birthYearJsonLd(page: BirthYearPage, locale: BirthYearLocale, now: Date): readonly string[] {
  if (isUnlisted(page)) return [];
  const registered = pageOf(page);
  const { heading, description } = birthYearSeo(locale, page, now);
  return [
    webPageJsonLdBlock(registered, locale, description, heading),
    breadcrumbJsonLdBlock(registered, locale, birthYearPack(locale).copy.nav.home, heading),
  ].filter((block) => block !== null);
}
