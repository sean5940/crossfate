/** 윷놀이 쪽의 메타, 구조화 데이터, 카카오톡 말풍선 그림이다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { YUT_COPY } from "@/content/yut";
import { YUT_ENTRY } from "@/content/yut/entry";
import type { YutLocale } from "@/i18n/yut-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { shareCardHash, shareCardPath } from "./share-card";
import { shareCardOf, sharePreview } from "./share-cards";

function yutPage(): PublicPage {
  const page = findPublicPage("yut");
  if (!page) throw new Error("yut 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function yutMetadata(locale: YutLocale): Metadata {
  const page = yutPage();
  const title = publicPageTitle(page, locale);
  const { description } = YUT_COPY.seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function yutJsonLd(locale: YutLocale): readonly string[] {
  const page = yutPage();
  const { name } = YUT_ENTRY;
  return [webPageJsonLdBlock(page, locale, YUT_COPY.seo.description, name), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, name)].filter(
    (block) => block !== null,
  );
}

/** 그림 내용이 바뀌면 주소도 바뀌어 메신저가 옛 그림을 쓰지 않는다. */
export function yutShareImage(locale: YutLocale): string {
  const card = shareCardOf(yutPage(), locale);
  return `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`;
}
