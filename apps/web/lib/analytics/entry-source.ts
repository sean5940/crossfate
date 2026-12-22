/**
 * 세션 첫 화면의 유입 길을 정하는 순수 모듈이다 (ADR-0076 2.5·6절).
 * 지금은 스텁이라 아무 유입도 정하지 않는다.
 */
import type { AnalyticsConsent } from "./consent";

export type EntrySource = "share" | "search" | "direct" | "other";
export type EntryLang = "ko" | "en";
export type EntryPageType = "home" | "guide" | "system" | "compare" | "type" | "omikuji" | "result";

/** 검색 엔진으로 보는 정확한 호스트(소문자) 목록이다. */
export const SEARCH_ENGINE_HOSTS: readonly string[] = [];

/** 검색 앱이 남기는 참조 주소의 앞부분 목록이다. */
export const SEARCH_APP_REFERRERS: readonly string[] = [];

/** 참조 주소가 검색 엔진이나 검색 앱인가. google 은 국가 도메인도 받고 그 밖의 하위 호스트는 받지 않는다. */
export function isSearchEngineReferrer(referrer: string): boolean {
  void referrer;
  return false;
}

/** 공유, 검색, 직접, 그 밖 순으로 유입 길을 정한다. 같은 호스트에서 왔으면 null 이다. */
export function classifyEntry(input: { search: string; referrer: string; currentHost: string }): EntrySource | null {
  void input;
  return null;
}

export function entryLang(pathname: string): EntryLang | null {
  void pathname;
  return null;
}

export function entryPageType(pathname: string): EntryPageType | null {
  void pathname;
  return null;
}

export interface EntryViewParams {
  entry: EntrySource;
  lang?: EntryLang;
  page_type?: EntryPageType;
}

/** `entry_view` 에 실을 값이다. 유입 길이 null 이면 null 이고 정하지 못한 언어·페이지 종류는 칸을 두지 않는다. */
export function entryViewParams(input: { href: string; referrer: string }): EntryViewParams | null {
  void input;
  return null;
}

export const ENTRY_VIEW_SESSION_KEY = "cf_entry_view";

export type EntryBeaconAction = "send" | "wait" | "drop";

/** 동의 상태와 이미 보냈는지를 보고 비콘이 할 일을 정한다. */
export function entryBeaconStep(input: {
  consent: AnalyticsConsent;
  alreadySent: boolean;
  params: EntryViewParams | null;
}): EntryBeaconAction {
  void input;
  return "drop";
}
