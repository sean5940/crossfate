/** 음력 변환과 우리 집 음력 날짜 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { lunarCopy } from "@/content/lunar";
import type { LunarLocale } from "@/i18n/lunar-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function lunarPage(): PublicPage {
  const page = findPublicPage("lunar");
  if (!page) throw new Error("음력 쪽이 공개 페이지 등록표에 없습니다");
  return page;
}

export function lunarMetadata(locale: LunarLocale): Metadata {
  const page = lunarPage();
  const title = publicPageTitle(page, locale);
  const { description } = lunarCopy(locale).seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function lunarJsonLd(locale: LunarLocale): readonly string[] {
  const { seo, heading } = lunarCopy(locale);
  const page = lunarPage();
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading)].filter((block) => block !== null);
}
