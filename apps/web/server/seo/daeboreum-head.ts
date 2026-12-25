/** 정월대보름 쪽의 메타, 구조화 데이터, 카카오톡 말풍선 그림이다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { DAEBOREUM_COPY } from "@/content/daeboreum";
import { DAEBOREUM_ENTRY } from "@/content/daeboreum/entry";
import type { DaeboreumLocale } from "@/i18n/daeboreum-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { shareCardHash, shareCardPath } from "./share-card";
import { shareCardOf, sharePreview } from "./share-cards";

function daeboreumPage(): PublicPage {
  const page = findPublicPage("daeboreum");
  if (!page) throw new Error("daeboreum 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function daeboreumMetadata(locale: DaeboreumLocale): Metadata {
  const page = daeboreumPage();
  const title = publicPageTitle(page, locale);
  const { description } = DAEBOREUM_COPY.seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function daeboreumJsonLd(locale: DaeboreumLocale): readonly string[] {
  const page = daeboreumPage();
  const { name } = DAEBOREUM_ENTRY;
  return [webPageJsonLdBlock(page, locale, DAEBOREUM_COPY.seo.description, name), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, name)].filter(
    (block) => block !== null,
  );
}

/** 그림 내용이 바뀌면 주소도 바뀌어 메신저가 옛 그림을 쓰지 않는다. */
export function daeboreumShareImage(locale: DaeboreumLocale): string {
  const card = shareCardOf(daeboreumPage(), locale);
  return `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`;
}
