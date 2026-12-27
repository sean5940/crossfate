// 신살 찾기 열세 쪽의 메타와 구조화 데이터다.
import type { Metadata } from "next";

import { SINSAL_INDEX } from "@/content/sinsal/index-page";
import { SINSAL_PAGES } from "@/content/sinsal/pages";
import { publicPath } from "@/i18n/public-path";
import type { SinsalLocale } from "@/i18n/sinsal-locales";
import type { CardSlug } from "@/lib/sinsal/cards";
import { SINSAL_PATH } from "@/lib/sinsal/paths";
import { sharedCardsUrl } from "@/lib/sinsal/share";
import { countWord } from "@/lib/sinsal/words";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";
import { absoluteUrl } from "./site-origin";

/** 도구 쪽이면 null 이다. */
type Target = CardSlug | null;

function pageOf(target: Target): PublicPage {
  const key = target === null ? "sinsal_index" : `sinsal:${target}`;
  const page = findPublicPage(key);
  if (!page) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

const textOf = (target: Target) => (target === null ? SINSAL_INDEX : SINSAL_PAGES[target]);

/** `shared` 는 받은 사람이 연 주소의 패다. 그 주소는 색인하지 않고 대표 주소는 도구 쪽이다. 카드에는 패를 단 주소를 적는다. */
export function sinsalMetadata(target: Target, locale: SinsalLocale, shared: readonly CardSlug[] = []): Metadata {
  const page = pageOf(target);
  const { description } = textOf(target);
  const title = publicPageTitle(page, locale);
  const head = { title, description, alternates: alternatesMetadata(page, locale) };
  if (shared.length === 0) return { ...head, ...sharePreview(page, locale, { title, description }) };
  const text = { title: `내 사주에 든 패 ${countWord(shared.length)}, 너는?`, description: SINSAL_INDEX.sharedDescription };
  return {
    ...head,
    ...sharePreview(page, locale, text, undefined, sharedCardsUrl(absoluteUrl(publicPath(locale, SINSAL_PATH)), shared)),
    robots: { index: false, follow: true },
  };
}

export function sinsalJsonLd(target: Target, locale: SinsalLocale): readonly string[] {
  const page = pageOf(target);
  const { name, description } = textOf(target);
  const parent = target === null ? undefined : { page: pageOf(null), name: SINSAL_INDEX.name };
  return [webPageJsonLdBlock(page, locale, description, name), breadcrumbJsonLdBlock(page, locale, "교차운세", name, parent)].filter((block) => block !== null);
}
