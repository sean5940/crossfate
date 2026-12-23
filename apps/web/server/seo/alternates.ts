import type { Metadata } from "next";

import { hreflangOf, SITE_LOCALES, X_DEFAULT_LOCALE, type SiteLocale } from "./locales";
import { legacyAlternates } from "./legacy";
import type { PublicPage } from "./public-pages";
import { isIndexingReleased } from "./release";
import { absoluteUrl } from "./site-origin";

export interface PageAlternates {
  canonical: string;
  languages: Readonly<Record<string, string>>;
}

/**
 * 대표 주소와 언어별 대체 주소. 대체 주소는 그 페이지에 경로가 있는 언어만 담는다.
 * x-default 는 기본 언어 경로가 있을 때만 더한다.
 * 만세력·오늘의 일진·택일은 짝 언어판이 없어 대체 주소를 내지 않는다(ADR-0081).
 */
export function pageAlternates(page: PublicPage, locale: SiteLocale): PageAlternates {
  const own = page.paths.get(locale);
  if (own === undefined) {
    throw new Error(`${page.key} 에는 ${locale} 판 경로가 없습니다`);
  }
  if (page.kind === "date_tool") return { canonical: absoluteUrl(own), languages: {} };

  const languages: Record<string, string> = {};
  for (const l of SITE_LOCALES) {
    const path = page.paths.get(l);
    if (path !== undefined) languages[hreflangOf(l)] = absoluteUrl(path);
  }
  const fallback = page.paths.get(X_DEFAULT_LOCALE);
  if (fallback !== undefined) languages["x-default"] = absoluteUrl(fallback);

  return { canonical: absoluteUrl(own), languages };
}

/**
 * 페이지 메타의 alternates. 표지가 꺼져 있으면 옛 동작을 내고 운영 주소를 읽지 않는다.
 * 그래서 NEXT_PUBLIC_SITE_URL 이 없는 빌드도 깨지지 않는다.
 * 등록표에 그 언어판 경로가 없으면(한국어·영어 밖 언어가 켜진 경우 등) 아무것도 달지 않는다.
 */
export function alternatesMetadata(page: PublicPage, locale: SiteLocale): NonNullable<Metadata["alternates"]> {
  const path = page.paths.get(locale);
  if (path === undefined) return {};
  if (!isIndexingReleased()) return legacyAlternates(path) ?? {};
  const { canonical, languages } = pageAlternates(page, locale);
  return { canonical, languages };
}
