/** 토정비결 조견표 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { newyearCopy } from "@/components/newyear/newyear-copy";
import { tojeongCopy } from "@/content/tojeong";
import type { TojeongLocale } from "@/i18n/tojeong-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function tojeongPage(): PublicPage {
  const page = findPublicPage("newyear_tojeong");
  if (!page) throw new Error("토정비결 조견표 쪽이 공개 페이지 등록표에 없습니다");
  return page;
}

export function tojeongMetadata(locale: TojeongLocale): Metadata {
  const page = tojeongPage();
  const title = publicPageTitle(page, locale);
  const { description } = tojeongCopy(locale).seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function tojeongJsonLd(locale: TojeongLocale): readonly string[] {
  const { seo, heading } = tojeongCopy(locale);
  const page = tojeongPage();
  return [webPageJsonLdBlock(page, locale, seo.description), breadcrumbJsonLdBlock(page, locale, newyearCopy(locale).nav.home, heading)].filter(
    (block) => block !== null,
  );
}
