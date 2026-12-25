// 손 없는 날 쪽의 메타와 구조화 데이터. 한국어판만 있다. `slug` 가 null 이면 달 목록이다.
import type { Metadata } from "next";

import type { SonnalMonth } from "@/lib/date-tools/sonnal";

import { alternatesMetadata } from "./alternates";
import { webPageJsonLdBlock } from "./page-json-ld";
import { publicPageHeading, publicPageTitle, sonnalPageDescription } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { sharePreview } from "./share-cards";

function pageOf(slug: SonnalMonth | null): PublicPage {
  const key = `sonnal:${slug ?? "index"}`;
  const page = findPublicPage(key);
  if (!page) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

export function sonnalTitle(slug: SonnalMonth | null): string {
  return publicPageHeading(pageOf(slug), "ko");
}

export function sonnalMetadata(slug: SonnalMonth | null): Metadata {
  const page = pageOf(slug);
  const title = publicPageTitle(page, "ko");
  const description = sonnalPageDescription(slug);
  return {
    title,
    description,
    alternates: alternatesMetadata(page, "ko"),
    ...sharePreview(page, "ko", { title, description }),
  };
}

export function sonnalJsonLd(slug: SonnalMonth | null): ReturnType<typeof webPageJsonLdBlock> {
  return webPageJsonLdBlock(pageOf(slug), "ko", sonnalPageDescription(slug));
}
