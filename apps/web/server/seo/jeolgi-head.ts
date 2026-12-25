/** 24절기 쪽의 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { frameCopy } from "@/components/ui/frame-copy";
import { JEOLGI_UPDATED, jeolgiTexts } from "@/content/jeolgi/seo";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { jeolgiSeo } from "@/server/jeolgi/seo";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function jeolgiPage(): PublicPage {
  const page = findPublicPage("jeolgi");
  if (!page) throw new Error("jeolgi 가 공개 페이지 등록표에 없습니다");
  return page;
}

export function jeolgiMetadata(locale: JeolgiLocale, now: Date): Metadata {
  const page = jeolgiPage();
  const { description } = jeolgiSeo(locale, now);
  return {
    title: publicPageTitle(page, locale, now),
    description,
    alternates: alternatesMetadata(page, locale),
    ...sharePreview(page, locale, { title: jeolgiTexts(locale).shareTitle, description }),
  };
}

export function jeolgiJsonLd(locale: JeolgiLocale, now: Date): readonly string[] {
  const page = jeolgiPage();
  const { heading, description } = jeolgiSeo(locale, now);
  return [
    webPageJsonLdBlock(page, locale, description, heading, JEOLGI_UPDATED),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, heading),
  ].filter((block) => block !== null);
}
