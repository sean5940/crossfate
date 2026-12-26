/**
 * 요청 하나를 어느 언어로 보낼지 정하는 규칙과 고른 언어 쿠키·측정 신호다(ADR-0074 6절).
 * 순수 모듈이다. Worker 진입점과 브라우저 비콘과 시험이 함께 쓰므로 `@/` 별칭과 런타임 API 를 쓰지 않는다.
 */
import { koreanEnglishPage, koreanOnlyPage } from "./korean-only";
import { NON_LOCALE_FIRST_SEGMENTS, enabledLocales, isSupportedLocale } from "./config";
import { ENTRY_REDIRECT_HEADERS, entryRedirectLocation } from "./entry-locale";

/** 운영자가 여는 언어 후보다. 차례는 열린 언어를 늘어놓는 차례다. */
export const OPERATOR_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
export type OperatorLocale = (typeof OPERATOR_LOCALES)[number];

function isOperatorLocale(value: string | undefined): value is OperatorLocale {
  return (OPERATOR_LOCALES as readonly (string | undefined)[]).includes(value);
}

/** 켜진 언어 가운데 운영자 언어만 `OPERATOR_LOCALES` 차례로 낸다. */
export function openLocales(env: { ENABLED_LOCALES?: string }): readonly OperatorLocale[] {
  const enabled: readonly string[] = enabledLocales({ ENABLED_LOCALES: env.ENABLED_LOCALES });
  return OPERATOR_LOCALES.filter((locale) => enabled.includes(locale));
}

const TRADITIONAL_SUBTAGS: readonly string[] = ["tw", "hk", "mo", "hant"];

/** 언어 태그 하나를 운영자 언어와 짝짓는다. 번체 태그만 `zh-hant` 이고 간체와 `zh` 는 null 이다. */
export function languageOfTag(tag: string): OperatorLocale | null {
  const [primary, ...rest] = tag.trim().toLowerCase().split("-");
  if (primary === "zh") return rest.some((part) => TRADITIONAL_SUBTAGS.includes(part)) ? "zh-hant" : null;
  return isOperatorLocale(primary) ? primary : null;
}

const LANGUAGE_TAG = /^[a-z]{1,8}(?:-[a-z0-9]{1,8})*$/i;
/** q 값은 0 이상 1 이하, 소수점 아래 셋째 자리까지만 인정한다(RFC 9110). */
const QVALUE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/** 태그를 q 내림차순으로 낸다. 같으면 적힌 차례다. q=0·`*`·꼴이 틀린 조각은 뺀다. */
export function rankedLanguages(acceptLanguage: string | null): readonly string[] {
  const ranked: { tag: string; q: number }[] = [];
  for (const item of (acceptLanguage ?? "").split(",")) {
    const [tagRaw = "", ...params] = item.split(";");
    const tag = tagRaw.trim();
    if (!LANGUAGE_TAG.test(tag)) continue;
    const weights = params.flatMap((param) => /^\s*q\s*=\s*(.*?)\s*$/i.exec(param)?.[1] ?? []);
    if (!weights.every((raw) => QVALUE.test(raw))) continue;
    const q = Number(weights.at(-1) ?? "1");
    if (q > 0) ranked.push({ tag, q });
  }
  // sort 는 같은 값의 차례를 지키므로 q 가 같으면 헤더에 적힌 차례가 남는다.
  return ranked.sort((a, b) => b.q - a.q).map(({ tag }) => tag);
}

const BROWSER_LANG = /^(?:[a-z]{2,3}|und)$/;

/** 처음 적힌 조각의 주 태그를 소문자로 낸다. 영문자 2~3자가 아니면 `und`, 헤더가 없거나 비면 null 이다. */
export function browserLangOf(acceptLanguage: string | null): string | null {
  if (acceptLanguage === null || acceptLanguage.trim() === "") return null;
  const primary = (/^[^,;-]*/.exec(acceptLanguage)?.[0] ?? "").trim().toLowerCase();
  return BROWSER_LANG.test(primary) ? primary : "und";
}

/** 처음 맞는 열린 언어를 고른다. 없으면 `en`, `en` 도 닫혀 있으면 `ko` 다. */
export function pickOpenLocale(acceptLanguage: string, open: readonly OperatorLocale[]): OperatorLocale {
  for (const tag of rankedLanguages(acceptLanguage)) {
    const locale = languageOfTag(tag);
    if (locale !== null && open.includes(locale)) return locale;
  }
  return open.includes("en") ? "en" : "ko";
}

export const LOCALE_PREF_COOKIE = "cf_locale";
/** 365일 */
export const LOCALE_PREF_MAX_AGE_S = 31_536_000;

/** 쿠키 값이 열린 언어와 글자까지 같을 때만 그 언어를 낸다. */
export function parseLocalePref(cookieHeader: string | null, open: readonly OperatorLocale[]): OperatorLocale | null {
  const prefix = `${LOCALE_PREF_COOKIE}=`;
  const pair = (cookieHeader ?? "")
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));
  const value = pair?.slice(prefix.length);
  return open.find((locale) => locale === value) ?? null;
}

/** 고른 언어 쿠키 한 줄이다. Worker 의 `Set-Cookie` 와 비콘의 `document.cookie` 가 함께 쓴다. */
export function localePrefCookieString(locale: OperatorLocale, secure: boolean): string {
  return `${LOCALE_PREF_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_PREF_MAX_AGE_S}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** 경로의 첫 마디가 지원 언어 이름이면 그 언어다. */
export function localeOfPath(pathname: string): OperatorLocale | null {
  const first = pathname.split("/")[1];
  return isOperatorLocale(first) ? first : null;
}

/**
 * 자기 언어에 없는 화면을 영어로 대신 보는 방문자인지 본다. 영어를 고른 것이 아니라서 고른 언어 쿠키를 바꾸지 않는다.
 * Worker 와 화면 안 이동의 비콘이 같은 규칙을 쓴다. `visitor` 는 방문자의 언어다.
 */
export function englishStandIn(pathname: string, visitor: OperatorLocale): boolean {
  if (localeOfPath(pathname) !== "en" || visitor === "ko" || visitor === "en") return false;
  return koreanEnglishPage(`/${pathname.split("/").slice(2).join("/")}`, visitor);
}

export type RequestKind = "document" | "rsc" | "prefetch";

/** 화면을 여는 요청인지, Next 의 화면 안 이동인지, 미리 받기인지 가른다. 미리 받기 표지를 먼저 본다. */
export function classifyRequest(headers: Headers, url: URL): RequestKind {
  const purpose = `${headers.get("Sec-Purpose") ?? ""} ${headers.get("Purpose") ?? ""}`.toLowerCase();
  if (headers.has("Next-Router-Prefetch") || purpose.includes("prefetch")) return "prefetch";
  if (headers.has("RSC") || headers.has("Next-Router-State-Tree") || url.searchParams.has("_rsc")) return "rsc";
  const dest = headers.get("Sec-Fetch-Dest");
  if (dest !== null) return dest === "document" ? "document" : "rsc";
  // Sec-Fetch 헤더를 보내지 않는 옛 브라우저다.
  return (headers.get("Accept") ?? "").toLowerCase().includes("text/html") ? "document" : "rsc";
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

const PASS: LocaleRouteDecision = { kind: "pass", setCookie: null, signal: null };

/** 응답이 쿠키로도 갈리므로 `Vary` 에 `Cookie` 를 더한다. */
const REDIRECT_HEADERS: Readonly<Record<string, string>> = {
  ...ENTRY_REDIRECT_HEADERS,
  Vary: `${ENTRY_REDIRECT_HEADERS.Vary}, Cookie`,
};

function redirectTo(location: string, signal: Extract<LocaleSignal, { kind: "auto_route" }> | null = null): LocaleRouteDecision {
  const hash = signal ? encodeSignalHash(signal) : "";
  return { kind: "redirect", status: 307, location: `${location}${hash}`, headers: REDIRECT_HEADERS, signal };
}

/** 요청 하나의 언어 판정이다. 언어 주소는 이동시키지 않고 뿌리와 로케일 없는 화면 주소만 이동시킨다. */
export function resolveLocaleRoute(input: LocaleRouteInput): LocaleRouteDecision {
  const { url, open, acceptLanguage } = input;
  const isDocument = input.requestKind === "document";
  const cookiePref = parseLocalePref(input.cookieHeader, open);
  const segments = url.pathname.split("/");
  const first = segments[1] ?? "";

  // 닫힌 언어 주소도 언어 주소다. 이동시키지 않고 쿠키도 건드리지 않는다.
  if (isSupportedLocale(first)) {
    const locale = localeOfPath(url.pathname);
    if (!isDocument || locale === null || !open.includes(locale)) return PASS;
    // 고른 언어가 없는 첫 방문은 브라우저 언어로 본다. 여기서 en 을 심으면 다음에 여는 첫 화면까지 영어로 굳는다.
    if (englishStandIn(url.pathname, cookiePref ?? pickOpenLocale(acceptLanguage ?? "", open))) return PASS;
    return {
      kind: "pass",
      setCookie: localePrefCookieString(locale, input.secure),
      signal: cookiePref !== null && cookiePref !== locale ? { kind: "switch", from: cookiePref, to: locale } : null,
    };
  }
  if (NON_LOCALE_FIRST_SEGMENTS.includes(first) || (segments.at(-1) ?? "").includes(".")) return PASS;

  // 한국어에만 있는 화면은 옮기지 않는다. 옮기면 404 다.
  const pref = input.ignorePref ? null : cookiePref;
  const wanted = pref ?? pickOpenLocale(acceptLanguage ?? "", open);
  if (input.globalLaunch && !koreanOnlyPage(url.pathname, wanted)) {
    if (url.pathname === "/") {
      if (pref !== null) return redirectTo(`/${pref}${url.search}`);
      const browserLang = browserLangOf(acceptLanguage);
      if (acceptLanguage !== null && browserLang !== null) {
        const locale = pickOpenLocale(acceptLanguage, open);
        return redirectTo(`/${locale}${url.search}`, isDocument ? { kind: "auto_route", locale, browserLang } : null);
      }
    } else if (pref !== null) {
      // 한국어 화면의 대표 주소는 접두어가 없어 이동하지 않는다(ADR-0022).
      if (pref !== "ko") {
        const target = koreanEnglishPage(url.pathname, pref) && open.includes("en") ? "en" : pref;
        return redirectTo(`/${target}${url.pathname}${url.search}`);
      }
    } else {
      // 첫 화면과 같은 규칙으로 열린 언어를 고른다. 그 언어에 없는 화면이면 영어다.
      const own = wanted !== "ko" && wanted !== "en" && !koreanEnglishPage(url.pathname, wanted);
      if (own) return redirectTo(`/${wanted}${url.pathname}${url.search}`);
      const location = entryRedirectLocation(url, acceptLanguage, true, { ENABLED_LOCALES: open.join(",") });
      if (location !== null) return redirectTo(location);
    }
  }

  // 여기까지 온 화면 주소는 한국어로 그린다.
  const ignored = isDocument && cookiePref !== null && cookiePref !== "ko";
  return ignored ? { kind: "pass", setCookie: null, signal: { kind: "pref_ignored", pref: cookiePref, served: "ko" } } : PASS;
}

export const LOCALE_SIGNAL_HASH_KEY = "cf-lr";
export const LOCALE_SIGNAL_META_NAME = "cf-locale-signal";

/** 넘김 주소 끝에 붙일 조각이다(예: `#cf-lr=en.ja`). */
export function encodeSignalHash(signal: Extract<LocaleSignal, { kind: "auto_route" }>): string {
  return `#${LOCALE_SIGNAL_HASH_KEY}=${signal.locale}.${signal.browserLang}`;
}

/** meta 의 content 값이다(예: `switch.en.ko`, `ignored.en.ko`). */
export function encodeSignalMeta(signal: Extract<LocaleSignal, { kind: "switch" | "pref_ignored" }>): string {
  return signal.kind === "switch" ? `switch.${signal.from}.${signal.to}` : `ignored.${signal.pref}.${signal.served}`;
}

/** 조각이나 meta 값을 신호로 되돌린다. 정한 값 밖이면 null 이다. */
export function parseLocaleSignal(raw: { hash?: string | null; meta?: string | null }): LocaleSignal | null {
  const hashPrefix = `#${LOCALE_SIGNAL_HASH_KEY}=`;
  if (raw.hash?.startsWith(hashPrefix)) {
    const [locale, browserLang = "", ...extra] = raw.hash.slice(hashPrefix.length).split(".");
    if (extra.length > 0 || !isOperatorLocale(locale) || !BROWSER_LANG.test(browserLang)) return null;
    return { kind: "auto_route", locale, browserLang };
  }
  const [kind, left, right, ...extra] = (raw.meta ?? "").split(".");
  if (extra.length > 0 || !isOperatorLocale(left) || !isOperatorLocale(right)) return null;
  if (kind === "switch") return { kind: "switch", from: left, to: right };
  if (kind === "ignored") return { kind: "pref_ignored", pref: left, served: right };
  return null;
}
