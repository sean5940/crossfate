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
 */
export function pageAlternates(page: PublicPage, locale: SiteLocale): PageAlternates {
  const own = page.paths.get(locale);
  if (own === undefined) {
    throw new Error(`${page.key} 에는 ${locale} 판 경로가 없습니다`);
  }

  const languages: Record<string, string> = {};
  for (const l of SITE_LOCALES) {
    const path = page.paths.get(l);
    if (path !== undefined) languages[hreflangOf(l)] = absoluteUrl(path);
  }
  const fallback = page.paths.get(X_DEFAULT_LOCALE);
  if (fallback !== undefined) languages["x-default"] = absoluteUrl(fallback);

  return { canonical: absoluteUrl(own), languages };
}

/** 한국어 피드의 주소다(`rss.ts`). 첫 화면과 해설 모음의 head 가 가리켜 로봇이 스스로 찾게 한다. */
export const RSS_PATH = "/rss.xml";

function feedOf(page: PublicPage, locale: SiteLocale): Pick<NonNullable<Metadata["alternates"]>, "types"> {
  const listed = locale === "ko" && (page.kind === "home" || page.kind === "guide_index");
  return listed ? { types: { "application/rss+xml": absoluteUrl(RSS_PATH) } } : {};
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
  return { canonical, languages, ...feedOf(page, locale) };
}
