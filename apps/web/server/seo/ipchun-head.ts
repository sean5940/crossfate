/** 입춘 쪽의 메타, 구조화 데이터, 카카오톡 말풍선 그림이다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { IPCHUN_TEXTS, IPCHUN_UPDATED } from "@/content/ipchun/seo";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { ipchunSeo } from "@/server/ipchun/seo";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { shareCardHash, shareCardPath } from "./share-card";
import { shareCardOf, sharePreview } from "./share-cards";

function ipchunPage(): PublicPage {
  const page = findPublicPage("ipchun");
  if (!page) throw new Error("ipchun 이 공개 페이지 등록표에 없습니다");
  return page;
}

export function ipchunMetadata(locale: JeolgiLocale, now: Date): Metadata {
  const page = ipchunPage();
  const { description, sentTitle } = ipchunSeo(now);
  return {
    title: publicPageTitle(page, locale, now),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: sentTitle, description }),
  };
}

export function ipchunJsonLd(locale: JeolgiLocale, now: Date): readonly string[] {
  const page = ipchunPage();
  const { heading, description } = ipchunSeo(now);
  return [
    webPageJsonLdBlock(page, locale, description, heading, IPCHUN_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, IPCHUN_TEXTS.name, { page: findPublicPage("jeolgi"), name: jeolgiTexts(locale).name }),
  ].filter((block) => block !== null);
}

/** 그림 내용이 바뀌면 주소도 바뀌어 메신저가 옛 그림을 쓰지 않는다. */
export function ipchunShareImage(locale: JeolgiLocale): string {
  const card = shareCardOf(ipchunPage(), locale);
  return `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`;
}
