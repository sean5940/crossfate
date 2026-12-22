/**
 * 언어 고르기 줄이 쓰는 링크 목록이다 (ADR-0076 2.10·6절). 등록표만 읽는 순수 모듈이다.
 */
import { DEFAULT_LOCALE, enabledLocales, isSupportedLocale, type AppLocale, type SupportedLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";
import { publicPath } from "@/i18n/public-path";
import { SITE_LOCALES, type SiteLocale } from "@/server/seo/locales";
import { listPublicPages } from "@/server/seo/public-pages";

export interface LanguageLink {
  locale: SiteLocale;
  href: string;
  /** null 이면 링크에 hreflang 을 달지 않고 lang 만 단다. 그 언어에 같은 내용의 페이지가 없다는 뜻이다. */
  hreflang: SiteLocale | null;
}

/** 짝이 없으면 홈보다 해설 목록이 가까운 첫 조각이다. */
const GUIDE_SECTIONS: ReadonlySet<string> = new Set(["guides", "system", "compare"]);

/** 유형 주소는 한글이라 브라우저와 등록표의 인코딩이 다를 수 있다. 풀리지 않는 글자는 그대로 둔다. */
function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/** 라우터는 안쪽 주소 `/ko/...` 를 줄 수 있고 공개 주소에는 `/ko` 가 없다. 그래서 언어를 먼저 떼어 낸다. */
function splitLocale(pathname: string): { locale: SupportedLocale; segments: readonly string[] } {
  const parts = pathname.split("/").filter(Boolean);
  const [first] = parts;
  if (first !== undefined && isSupportedLocale(first)) return { locale: first, segments: parts.slice(1) };
  return { locale: DEFAULT_LOCALE, segments: parts };
}

/** 지금 언어를 뺀 열린 언어마다 하나씩 낸다. 등록표에 짝이 없으면 그 언어의 해설 목록이나 홈으로 보낸다. */
export function languageLinksFor(
  pathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): readonly LanguageLink[] {
  const { locale: current, segments } = splitLocale(pathname);
  const enabled = enabledLocales(env);
  const others = SITE_LOCALES.filter((l) => l !== current && enabled.includes(l));
  if (others.length === 0) return [];

  const pages = listPublicPages(env);
  const here = decoded(publicPath(current, segments.length === 0 ? "" : `/${segments.join("/")}`));
  const page = pages.find((p) => {
    const own = p.paths.get(current);
    return own !== undefined && decoded(own) === here;
  });
  const guideIndex = GUIDE_SECTIONS.has(segments[0] ?? "") ? pages.find((p) => p.kind === "guide_index") : undefined;

  return others.map((locale) => {
    const pair = page?.paths.get(locale);
    if (pair !== undefined) return { locale, href: pair, hreflang: locale };
    return { locale, href: guideIndex?.paths.get(locale) ?? publicPath(locale, ""), hreflang: null };
  });
}

/** 언어마다 화면이 있는 라우트 머리다(ADR-0078 6절). 아직 비어 있다. */
export const LOCALE_ROUTE_TABLE: Readonly<Record<OperatorLocale, readonly string[]>> = {
  ko: [],
  en: [],
  ja: [],
  "zh-hant": [],
  th: [],
  vi: [],
};

/** `pathname` 은 언어 접두가 없는 경로다. 아직 늘 false 다. */
export function hasLocaleRoute(locale: OperatorLocale, pathname: string): boolean {
  void [locale, pathname];
  return false;
}

/** 지금 화면의 다른 언어 주소다. 없으면 그 언어 홈으로 보낸다. 아직 빈 문자열이다. */
export function languageAlternateHref(pathname: string, from: AppLocale, to: OperatorLocale): string {
  void [pathname, from, to];
  return "";
}
