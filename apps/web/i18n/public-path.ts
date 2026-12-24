import { DEFAULT_LOCALE, copyLocaleOf, enabledLocales, isSupportedLocale, type SupportedLocale } from "./config";

/** 언어에 맞는 공개 주소. 한국어는 접두어가 없다. 홈(rest 가 빈 문자열)의 한국어 주소는 '/' 다. */
export function publicPath(locale: SupportedLocale, rest: string): string {
  if (locale === DEFAULT_LOCALE) return rest === "" ? "/" : rest;
  return `/${locale}${rest}`;
}

/** 약관·정책 문서의 공개 주소다. 한국어 밖에서는 공통 영어 판 하나를 쓰므로 영어 주소로 보낸다(ADR-0014). */
export function legalPath(locale: SupportedLocale, slug: string): string {
  return publicPath(copyLocaleOf(locale), `/legal/${slug}`);
}

/**
 * 공개 주소를 언어와 나머지로 나눈다. 홈의 rest 는 빈 문자열이다.
 * 접두어 없는 주소는 한국어 주소다. `/ko` 접두어와 꺼진 언어 접두어는 null 이다.
 */
export function splitPublicPath(
  pathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): { locale: SupportedLocale; rest: string } | null {
  if (pathname === "" || pathname === "/") return { locale: DEFAULT_LOCALE, rest: "" };
  if (!pathname.startsWith("/")) return null;
  const slash = pathname.indexOf("/", 1);
  const first = slash === -1 ? pathname.slice(1) : pathname.slice(1, slash);
  const rest = slash === -1 ? "" : pathname.slice(slash);
  if (first === DEFAULT_LOCALE) return null;
  if (isSupportedLocale(first)) {
    return enabledLocales(env).includes(first) ? { locale: first, rest } : null;
  }
  return { locale: DEFAULT_LOCALE, rest: pathname };
}
