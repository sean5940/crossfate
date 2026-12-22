/**
 * 페이지 메타데이터의 canonical·대체 언어가 등록표와 같은지 보는 시험 도우미다 (ADR-0076 2.1·6절).
 * 지금은 스텁이라 늘 빈 목록을 낸다.
 */
import type { Metadata } from "next";

import type { SiteLocale } from "./locales";
import type { PublicPage } from "./public-pages";

/** 등록표와 다른 점을 이유 줄로 낸다. 같으면 빈 배열이다. */
export function metadataAlternatesFromRegistry(
  page: PublicPage,
  locale: SiteLocale,
  metadata: Metadata,
): readonly string[] {
  void page;
  void locale;
  void metadata;
  return [];
}
