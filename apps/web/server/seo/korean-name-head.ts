/** 생일로 받는 한국 이름과 짓는 법 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import type { KoreanName } from "@crossfate/engines/korean-name/names";

import { frameCopy } from "@/components/ui/frame-copy";
import { koreanNameCopy, koreanNameHowCopy, koreanNameTexts } from "@/content/korean-name";
import { fmt } from "@/i18n/format";
import { isKoreanNameIndexedLocale, type KoreanNameIndexedLocale, type KoreanNameLocale } from "@/i18n/korean-name-locales";
import { koreanNameHref, type SentCard } from "@/lib/korean-name/address";
import { meaningOf, readingOf } from "@/lib/korean-name/card-name";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { nameCardPreview, sharePreview } from "./share-cards";

type Kind = "korean_name" | "korean_name_how";

function pageOf(kind: Kind): PublicPage {
  const page = findPublicPage(kind);
  if (!page) throw new Error(`${kind} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

function receivedText(name: KoreanName, locale: KoreanNameLocale): { title: string; description: string } {
  const { title, description } = koreanNameCopy(locale).received;
  const vars = { name: readingOf(name, locale), hangul: name.hangul, meaning: meaningOf(name, koreanNameTexts(locale)) };
  return { title: fmt(title, vars), description: fmt(description, vars) };
}

/** 한국어 쪽과 카드 주소는 색인하지 않는다. 카드 주소의 대표 주소는 도구 쪽이다. */
export function koreanNameMetadata(locale: KoreanNameLocale, sent: SentCard | null): Metadata {
  const { seo } = koreanNameCopy(locale);
  const text = sent === null ? seo : receivedText(sent.name, locale);
  const hidden = { robots: { index: false, follow: true } };
  if (!isKoreanNameIndexedLocale(locale)) {
    return { ...seo, alternates: { canonical: koreanNameHref(locale) }, ...hidden, ...sharePreview(null, locale, text) };
  }
  const page = pageOf("korean_name");
  const base = { title: publicPageTitle(page, locale), description: seo.description, alternates: alternatesMetadata(page, locale) };
  if (sent !== null) return { ...base, ...hidden, ...nameCardPreview(sent.name, locale, text) };
  return { ...base, ...sharePreview(page, locale, text) };
}

export function koreanNameHowMetadata(locale: KoreanNameIndexedLocale): Metadata {
  const page = pageOf("korean_name_how");
  const { seo } = koreanNameHowCopy(locale);
  return {
    title: publicPageTitle(page, locale),
    description: seo.description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, seo),
  };
}

export function koreanNameJsonLd(kind: Kind, locale: KoreanNameIndexedLocale): readonly string[] {
  const page = pageOf(kind);
  const { brand } = frameCopy(locale);
  const how = koreanNameHowCopy(locale);
  const tool = koreanNameCopy(locale);
  const blocks =
    kind === "korean_name"
      ? [webPageJsonLdBlock(page, locale, tool.seo.description), breadcrumbJsonLdBlock(page, locale, brand, tool.page.title)]
      : [webPageJsonLdBlock(page, locale, how.seo.description), breadcrumbJsonLdBlock(page, locale, brand, how.title, { page: pageOf("korean_name"), name: tool.page.title })];
  return blocks.filter((block) => block !== null);
}
