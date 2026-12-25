/** 설날 쪽의 메타, 구조화 데이터, 카카오톡 말풍선 그림이다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { SEOLLAL_COPY } from "@/content/seollal";
import { SEOLLAL_ENTRY } from "@/content/seollal/entry";
import type { SeollalLocale } from "@/i18n/seollal-locales";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { shareCardHash, shareCardPath } from "./share-card";
import { shareCardOf, sharePreview } from "./share-cards";

function seollalPage(): PublicPage {
  const page = findPublicPage("seollal");
  if (!page) throw new Error("seollal 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function seollalMetadata(locale: SeollalLocale): Metadata {
  const page = seollalPage();
  const title = publicPageTitle(page, locale);
  const { description } = SEOLLAL_COPY.seo;
  return { title, description, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, { title, description }) };
}

export function seollalJsonLd(locale: SeollalLocale): readonly string[] {
  const page = seollalPage();
  const { name } = SEOLLAL_ENTRY;
  return [webPageJsonLdBlock(page, locale, SEOLLAL_COPY.seo.description, name), breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, name)].filter(
    (block) => block !== null,
  );
}

/** 그림 내용이 바뀌면 주소도 바뀌어 메신저가 옛 그림을 쓰지 않는다. */
export function seollalShareImage(locale: SeollalLocale): string {
  const card = shareCardOf(seollalPage(), locale);
  return `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`;
}
