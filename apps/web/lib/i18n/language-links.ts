/**
 * 언어 고르기 줄이 쓰는 링크 목록이다 (ADR-0076 2.10·6절). 등록표만 읽는 순수 모듈이 된다.
 * 지금은 스텁이라 늘 빈 목록을 낸다.
 */
import type { SiteLocale } from "@/server/seo/locales";

export interface LanguageLink {
  locale: SiteLocale;
  href: string;
  /** null 이면 링크에 hreflang 을 달지 않고 lang 만 단다. 그 언어에 같은 내용의 페이지가 없다는 뜻이다. */
  hreflang: SiteLocale | null;
}

/** 지금 언어를 뺀 열린 언어마다 하나씩 낸다. 등록표에 짝이 없으면 그 언어의 해설 목록이나 홈으로 보낸다. */
export function languageLinksFor(
  pathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): readonly LanguageLink[] {
  void pathname;
  void env;
  return [];
}
