/**
 * 세션 첫 화면의 유입 길을 정하는 순수 모듈이다 (ADR-0076 2.5·6절).
 * 브라우저 전역을 읽지 않는다. 주소와 참조 주소는 부르는 쪽(`EntryViewBeacon`)이 넘긴다.
 */
import { shareMarkerOf } from "@/lib/share/share-marker";
import { isAppLocale, type AppLocale } from "@/i18n/config";
import type { AnalyticsConsent } from "./consent";
import { ANALYTICS_STORAGE_KEYS } from "./storage-keys";

export type EntrySource = "share" | "search" | "direct" | "other";
export type EntryLang = AppLocale;
export type EntryPageType = "home" | "guide" | "system" | "compare" | "type" | "omikuji" | "result";

/** 검색 엔진으로 보는 정확한 호스트(소문자) 목록이다. google 은 국가 도메인이 많아 `GOOGLE_HOST` 로 따로 본다. */
export const SEARCH_ENGINE_HOSTS: readonly string[] = [
  "bing.com",
  "www.bing.com",
  "cn.bing.com",
  "naver.com",
  "www.naver.com",
  "m.naver.com",
  "search.naver.com",
  "m.search.naver.com",
  "daum.net",
  "www.daum.net",
  "m.daum.net",
  "search.daum.net",
  "m.search.daum.net",
  "search.yahoo.com",
  "search.yahoo.co.jp",
  "duckduckgo.com",
  "html.duckduckgo.com",
  "baidu.com",
  "www.baidu.com",
  "m.baidu.com",
  "yandex.ru",
  "yandex.com",
  "www.ecosia.org",
  "search.brave.com",
  "www.startpage.com",
  "www.qwant.com",
  "search.zum.com",
];

/** 검색 앱이 남기는 참조 주소의 앞부분 목록이다. */
export const SEARCH_APP_REFERRERS: readonly string[] = ["android-app://com.google.android.googlequicksearchbox"];

/** `google.com`·`google.de`·`google.co.kr`·`google.com.hk` 꼴이다. gemini·mail 같은 하위 호스트는 검색이 아니다. */
const GOOGLE_HOST = /^(?:www\.|m\.)?google\.(?:com|cat|[a-z]{2}|(?:co|com)\.[a-z]{2})$/;

/** 주소로 읽지 못하면 null 이다. */
function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/** 참조 주소가 검색 엔진이나 검색 앱인가. google 은 국가 도메인도 받고 그 밖의 하위 호스트는 받지 않는다. */
export function isSearchEngineReferrer(referrer: string): boolean {
  if (SEARCH_APP_REFERRERS.some((prefix) => referrer.startsWith(prefix))) return true;
  const url = parseUrl(referrer);
  if (url === null || (url.protocol !== "https:" && url.protocol !== "http:")) return false;
  return SEARCH_ENGINE_HOSTS.includes(url.hostname) || GOOGLE_HOST.test(url.hostname);
}

/** 공유, 검색, 직접, 그 밖 순으로 유입 길을 정한다. 같은 호스트에서 왔으면 null 이다. */
export function classifyEntry(input: { search: string; referrer: string; currentHost: string }): EntrySource | null {
  const { search, referrer, currentHost } = input;
  if (referrer !== "" && parseUrl(referrer)?.host === currentHost) return null;
  if (shareMarkerOf(search) !== null) return "share";
  if (isSearchEngineReferrer(referrer)) return "search";
  return referrer === "" ? "direct" : "other";
}

/** 경로 첫 마디가 로캘 접두(`en`·`ja`·`zh-hant` 꼴)인지 본다. `share-tag.ts` 와 같은 규칙이다. */
const LOCALE_SEGMENT = /^[a-z]{2}(?:-[a-z]+)?$/;

function splitPath(pathname: string): { locale: string | null; head: string | null } {
  const segments = pathname.split("/").filter((segment) => segment !== "");
  const first = segments[0];
  if (first === undefined) return { locale: null, head: null };
  if (LOCALE_SEGMENT.test(first)) return { locale: first, head: segments[1] ?? null };
  return { locale: null, head: first };
}

/** 로캘 접두가 없으면 기본 언어인 ko 다. 화면이 없는 로캘은 null 이다. */
export function entryLang(pathname: string): EntryLang | null {
  const { locale } = splitPath(pathname);
  if (locale === null || locale === "ko") return "ko";
  return isAppLocale(locale) ? locale : null;
}

const PAGE_TYPE_BY_HEAD: ReadonlyMap<string, EntryPageType> = new Map([
  ["guides", "guide"],
  ["system", "system"],
  ["compare", "compare"],
  ["type", "type"],
  ["santong", "omikuji"],
  ["omikuji", "omikuji"],
  ["result", "result"],
  ["match", "result"],
  ["group", "result"],
  ["invite", "result"],
]);

/** 로캘 접두를 뗀 첫 마디로 페이지 종류를 고른다. 일곱 종류 밖이면 null 이다. */
export function entryPageType(pathname: string): EntryPageType | null {
  const { head } = splitPath(pathname);
  return head === null ? "home" : (PAGE_TYPE_BY_HEAD.get(head) ?? null);
}

export interface EntryViewParams {
  entry: EntrySource;
  lang?: EntryLang;
  page_type?: EntryPageType;
}

/** `entry_view` 에 실을 값이다. 유입 길이 null 이면 null 이고 정하지 못한 언어·페이지 종류는 칸을 두지 않는다. */
export function entryViewParams(input: { href: string; referrer: string }): EntryViewParams | null {
  const url = parseUrl(input.href);
  if (url === null) return null;
  const entry = classifyEntry({ search: url.search, referrer: input.referrer, currentHost: url.host });
  if (entry === null) return null;
  const lang = entryLang(url.pathname);
  const pageType = entryPageType(url.pathname);
  return { entry, ...(lang !== null && { lang }), ...(pageType !== null && { page_type: pageType }) };
}

export const ENTRY_VIEW_SESSION_KEY = ANALYTICS_STORAGE_KEYS.entryView;

export type EntryBeaconAction = "send" | "wait" | "drop";

/** 동의 상태와 이미 보냈는지를 보고 비콘이 할 일을 정한다. */
export function entryBeaconStep(input: {
  consent: AnalyticsConsent;
  alreadySent: boolean;
  params: EntryViewParams | null;
}): EntryBeaconAction {
  if (input.params === null || input.consent === "denied") return "drop";
  if (input.consent === null) return "wait";
  return input.alreadySent ? "drop" : "send";
}
