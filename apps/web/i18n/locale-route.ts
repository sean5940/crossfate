/**
 * 요청 하나를 어느 언어로 보낼지 정하는 규칙과 고른 언어 쿠키·측정 신호다(ADR-0074 6절).
 * 순수 모듈이다. Worker 진입점과 브라우저 비콘과 시험이 함께 쓰므로 `@/` 별칭과 런타임 API 를 쓰지 않는다.
 *
 * 지금은 이름과 타입만 있는 스텁이다. 상수는 ADR 값이고 함수는 아무것도 판정하지 않는다.
 */

/** 운영자가 여는 언어 후보다. 차례는 열린 언어를 늘어놓는 차례다. */
export const OPERATOR_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
export type OperatorLocale = (typeof OPERATOR_LOCALES)[number];

/** 켜진 언어 가운데 운영자 언어만 `OPERATOR_LOCALES` 차례로 낸다. */
export function openLocales(env: { ENABLED_LOCALES?: string }): readonly OperatorLocale[] {
  void env;
  return [];
}

/** 언어 태그 하나를 운영자 언어와 짝짓는다. 번체 태그만 `zh-hant` 이고 간체와 `zh` 는 null 이다. */
export function languageOfTag(tag: string): OperatorLocale | null {
  void tag;
  return null;
}

/** 태그를 q 내림차순으로 낸다. 같으면 적힌 차례다. q=0·`*`·꼴이 틀린 조각은 뺀다. */
export function rankedLanguages(acceptLanguage: string | null): readonly string[] {
  void acceptLanguage;
  return [];
}

/** 처음 적힌 조각의 주 태그를 소문자로 낸다. 영문자 2~3자가 아니면 `und`, 헤더가 없거나 비면 null 이다. */
export function browserLangOf(acceptLanguage: string | null): string | null {
  void acceptLanguage;
  return null;
}

/** 처음 맞는 열린 언어를 고른다. 없으면 `en`, `en` 도 닫혀 있으면 `ko` 다. */
export function pickOpenLocale(acceptLanguage: string, open: readonly OperatorLocale[]): OperatorLocale {
  void acceptLanguage;
  void open;
  return "en";
}

export const LOCALE_PREF_COOKIE = "cf_locale";
/** 365일 */
export const LOCALE_PREF_MAX_AGE_S = 31_536_000;

/** 쿠키 값이 열린 언어와 글자까지 같을 때만 그 언어를 낸다. */
export function parseLocalePref(cookieHeader: string | null, open: readonly OperatorLocale[]): OperatorLocale | null {
  void cookieHeader;
  void open;
  return null;
}

/** 고른 언어 쿠키 한 줄이다. Worker 의 `Set-Cookie` 와 비콘의 `document.cookie` 가 함께 쓴다. */
export function localePrefCookieString(locale: OperatorLocale, secure: boolean): string {
  void locale;
  void secure;
  return "";
}

/** 경로의 첫 마디가 지원 언어 이름이면 그 언어다. */
export function localeOfPath(pathname: string): OperatorLocale | null {
  void pathname;
  return null;
}

export type RequestKind = "document" | "rsc" | "prefetch";

/** 화면을 여는 요청인지, Next 의 화면 안 이동인지, 미리 받기인지 가른다. 미리 받기 표지를 먼저 본다. */
export function classifyRequest(headers: Headers, url: URL): RequestKind {
  void headers;
  void url;
  return "document";
}

export type LocaleSignal =
  | { kind: "auto_route"; locale: OperatorLocale; browserLang: string }
  | { kind: "switch"; from: OperatorLocale; to: OperatorLocale }
  | { kind: "pref_ignored"; pref: OperatorLocale; served: OperatorLocale };

export interface LocaleRouteInput {
  url: URL;
  acceptLanguage: string | null;
  cookieHeader: string | null;
  /** `classifyRequest` 결과다. `document` 가 아니면 쿠키를 쓰지 않고 신호를 싣지 않는다. */
  requestKind: RequestKind;
  globalLaunch: boolean;
  open: readonly OperatorLocale[];
  secure: boolean;
  /** 시험 전용이다. 운영 진입점은 넘기지 않는다. */
  ignorePref?: boolean;
}

export type LocaleRouteDecision =
  | {
      kind: "redirect";
      status: 307;
      /** `#cf-lr=…` 가 붙을 수 있다. */
      location: string;
      headers: Readonly<Record<string, string>>;
      signal: LocaleSignal | null;
    }
  | {
      kind: "pass";
      setCookie: string | null;
      /** HTML 의 meta 로 실린다. */
      signal: LocaleSignal | null;
    };

/** 요청 하나의 언어 판정이다. 스텁은 늘 그대로 통과시킨다. */
export function resolveLocaleRoute(input: LocaleRouteInput): LocaleRouteDecision {
  void input;
  return { kind: "pass", setCookie: null, signal: null };
}

export const LOCALE_SIGNAL_HASH_KEY = "cf-lr";
export const LOCALE_SIGNAL_META_NAME = "cf-locale-signal";

/** 넘김 주소 끝에 붙일 조각이다(예: `#cf-lr=en.ja`). */
export function encodeSignalHash(signal: Extract<LocaleSignal, { kind: "auto_route" }>): string {
  void signal;
  return "";
}

/** meta 의 content 값이다(예: `switch.en.ko`, `ignored.en.ko`). */
export function encodeSignalMeta(signal: Extract<LocaleSignal, { kind: "switch" | "pref_ignored" }>): string {
  void signal;
  return "";
}

/** 조각이나 meta 값을 신호로 되돌린다. 정한 값 밖이면 null 이다. */
export function parseLocaleSignal(raw: { hash?: string | null; meta?: string | null }): LocaleSignal | null {
  void raw;
  return null;
}
