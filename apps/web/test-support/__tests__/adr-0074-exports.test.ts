/**
 * ADR-0074 6절이 정한 새 공개 이름이 모두 있는지 확인한다(앞 증분의 `adr-0069-exports.test.ts` 를 본떴다).
 * ADR 이 값을 정한 상수는 그 값과 같은지 본다. 스텁이 시험을 거짓으로 통과시키지 않는지도 셋을 골라 본다.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, expectTypeOf, it, vi } from "vitest";

import {
  LocaleSignalBeacon,
  clientLocaleTransition,
  signalToEvent,
  type ClientLocaleTransition,
} from "../../components/analytics/LocaleSignalBeacon";
import {
  BROWSER_PRERENDER_HEADERS,
  NEXT_PREFETCH_HEADERS,
  NEXT_RSC_NAV_HEADERS,
  entryResponseForTest,
  localeRouteResponseForTest,
} from "../../components/global-launch/__tests__/locale-screens";
import {
  EXPRESSION_FORBIDDEN_TERMS_EN,
  EXPRESSION_FORBIDDEN_TERMS_JA,
  FOREIGN_CUSTOM_FEATURE_NAME_TERMS,
  HANGUL_PATTERN,
  collectExpressionSources,
  expressionPackViolations,
  type ExpressionSourceEntry,
  type ExpressionViolation,
} from "../../content/expressions/check";
import { FEATURE_EXPRESSIONS_EN } from "../../content/expressions/features.en";
import { FEATURE_EXPRESSIONS_JA } from "../../content/expressions/features.ja";
import { OMIKUJI_EXPRESSION_FILES, featureExpressions, omikujiExpressions } from "../../content/expressions/index";
import { OMIKUJI_EXPRESSIONS_EN } from "../../content/expressions/omikuji.en";
import { OMIKUJI_EXPRESSIONS_JA } from "../../content/expressions/omikuji.ja";
import {
  EXPRESSION_LOCALES,
  FEATURE_EXPRESSION_KEYS,
  type ExpressionLocale,
  type ExpressionPoem,
  type FeatureExpressionPack,
  type OmikujiExpressionPack,
  type Sourced,
} from "../../content/expressions/types";
import { OMIKUJI_FORTUNE_ITEMS, OMIKUJI_SLIP_GRADES, type OmikujiSlipPool } from "../../content/omikuji/slips.ko";
import {
  LOCALE_PREF_COOKIE,
  LOCALE_PREF_MAX_AGE_S,
  LOCALE_SIGNAL_HASH_KEY,
  LOCALE_SIGNAL_META_NAME,
  OPERATOR_LOCALES,
  browserLangOf,
  classifyRequest,
  encodeSignalHash,
  encodeSignalMeta,
  languageOfTag,
  localeOfPath,
  localePrefCookieString,
  openLocales,
  parseLocalePref,
  parseLocaleSignal,
  pickOpenLocale,
  rankedLanguages,
  resolveLocaleRoute,
  type LocaleRouteDecision,
  type LocaleRouteInput,
  type LocaleSignal,
  type OperatorLocale,
  type RequestKind,
} from "../../i18n/locale-route";
import {
  ANALYTICS_EVENT_PARAMS,
  ANALYTICS_EVENT_PARAM_VALUES,
  sanitizeEventParams,
  type AnalyticsEventParamMap,
} from "../../lib/analytics/events";
import { injectLocaleSignalMeta } from "../../lib/geo/locale-signal-meta";
import type { SlipOutcome } from "../../server/omikuji/draw";
import { drawLocalizedSlip, localizeSlip, type DrawLocale, type LocalizedSlipView } from "../../server/omikuji/localized-draw";
import type { RandomSource } from "../../server/omikuji/random";
import { seedOfRequestKey } from "../request-key-seed";

// `locale-screens.tsx` 가 페이지와 결제 폼을 함께 불러오므로 요청 문맥이 필요한 모듈을 대체한다.
vi.mock("server-only", () => ({}));
vi.mock("next/headers",() => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
  usePathname: () => "/",
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/app/actions", () => ({}));

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

/** ADR-0074 6절 코드 블록의 새 이름이다. 경로는 실제 배치를 따른다. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "apps/web/i18n/locale-route.ts",
    [
      "OPERATOR_LOCALES",
      "OperatorLocale",
      "openLocales",
      "languageOfTag",
      "rankedLanguages",
      "browserLangOf",
      "pickOpenLocale",
      "LOCALE_PREF_COOKIE",
      "LOCALE_PREF_MAX_AGE_S",
      "parseLocalePref",
      "localePrefCookieString",
      "localeOfPath",
      "RequestKind",
      "classifyRequest",
      "LocaleSignal",
      "LocaleRouteInput",
      "LocaleRouteDecision",
      "resolveLocaleRoute",
      "LOCALE_SIGNAL_HASH_KEY",
      "LOCALE_SIGNAL_META_NAME",
      "encodeSignalHash",
      "encodeSignalMeta",
      "parseLocaleSignal",
    ],
  ],
  ["apps/web/lib/geo/locale-signal-meta.ts", ["injectLocaleSignalMeta"]],
  [
    "apps/web/components/global-launch/__tests__/locale-screens.tsx",
    [
      "entryResponseForTest",
      "localeRouteResponseForTest",
      "NEXT_PREFETCH_HEADERS",
      "NEXT_RSC_NAV_HEADERS",
      "BROWSER_PRERENDER_HEADERS",
    ],
  ],
  [
    "apps/web/components/analytics/LocaleSignalBeacon.tsx",
    ["LocaleSignalBeacon", "ClientLocaleTransition", "clientLocaleTransition", "signalToEvent"],
  ],
  [
    "apps/web/content/expressions/types.ts",
    [
      "EXPRESSION_LOCALES",
      "ExpressionLocale",
      "Sourced",
      "ExpressionPoem",
      "OmikujiExpressionPack",
      "FEATURE_EXPRESSION_KEYS",
      "FeatureExpressionKey",
      "FeatureExpression",
      "FeatureExpressionPack",
    ],
  ],
  ["apps/web/content/expressions/omikuji.en.ts", ["OMIKUJI_EXPRESSIONS_EN"]],
  ["apps/web/content/expressions/omikuji.ja.ts", ["OMIKUJI_EXPRESSIONS_JA"]],
  ["apps/web/content/expressions/features.en.ts", ["FEATURE_EXPRESSIONS_EN"]],
  ["apps/web/content/expressions/features.ja.ts", ["FEATURE_EXPRESSIONS_JA"]],
  ["apps/web/content/expressions/index.ts", ["omikujiExpressions", "featureExpressions", "OMIKUJI_EXPRESSION_FILES"]],
  [
    "apps/web/content/expressions/check.ts",
    [
      "HANGUL_PATTERN",
      "EXPRESSION_FORBIDDEN_TERMS_EN",
      "EXPRESSION_FORBIDDEN_TERMS_JA",
      "FOREIGN_CUSTOM_FEATURE_NAME_TERMS",
      "ExpressionViolation",
      "expressionPackViolations",
      "ExpressionSourceEntry",
      "collectExpressionSources",
    ],
  ],
  [
    "apps/web/server/omikuji/localized-draw.ts",
    ["DrawLocale", "LocalizedSlipView", "localizeSlip", "drawLocalizedSlip"],
  ],
  ["apps/web/test-support/request-key-seed.ts", ["seedOfRequestKey"]],
];

function hasExportLine(source: string, name: string): boolean {
  return new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m").test(source);
}

describe("ADR-0074 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(join(REPO_ROOT, file), "utf8");
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it("함수 이름들이 함수다", () => {
    for (const fn of [
      openLocales,
      languageOfTag,
      rankedLanguages,
      browserLangOf,
      pickOpenLocale,
      parseLocalePref,
      localePrefCookieString,
      localeOfPath,
      classifyRequest,
      resolveLocaleRoute,
      encodeSignalHash,
      encodeSignalMeta,
      parseLocaleSignal,
      injectLocaleSignalMeta,
      entryResponseForTest,
      localeRouteResponseForTest,
      LocaleSignalBeacon,
      clientLocaleTransition,
      signalToEvent,
      omikujiExpressions,
      featureExpressions,
      expressionPackViolations,
      collectExpressionSources,
      localizeSlip,
      drawLocalizedSlip,
      seedOfRequestKey,
    ]) {
      expect(typeof fn).toBe("function");
    }
  });

  it("시그니처가 6절과 같다", () => {
    type Open = readonly OperatorLocale[];
    expectTypeOf<OperatorLocale>().toEqualTypeOf<"ko" | "en" | "ja" | "zh-hant" | "th" | "vi">();
    expectTypeOf(openLocales).toEqualTypeOf<(env: { ENABLED_LOCALES?: string }) => Open>();
    expectTypeOf(languageOfTag).toEqualTypeOf<(tag: string) => OperatorLocale | null>();
    expectTypeOf(rankedLanguages).toEqualTypeOf<(acceptLanguage: string | null) => readonly string[]>();
    expectTypeOf(browserLangOf).toEqualTypeOf<(acceptLanguage: string | null) => string | null>();
    expectTypeOf(pickOpenLocale).toEqualTypeOf<(acceptLanguage: string, open: Open) => OperatorLocale>();
    expectTypeOf(parseLocalePref).toEqualTypeOf<(cookieHeader: string | null, open: Open) => OperatorLocale | null>();
    expectTypeOf(localePrefCookieString).toEqualTypeOf<(locale: OperatorLocale, secure: boolean) => string>();
    expectTypeOf(localeOfPath).toEqualTypeOf<(pathname: string) => OperatorLocale | null>();
    expectTypeOf<RequestKind>().toEqualTypeOf<"document" | "rsc" | "prefetch">();
    expectTypeOf(classifyRequest).toEqualTypeOf<(headers: Headers, url: URL) => RequestKind>();
    expectTypeOf<LocaleSignal>().toEqualTypeOf<
      | { kind: "auto_route"; locale: OperatorLocale; browserLang: string }
      | { kind: "switch"; from: OperatorLocale; to: OperatorLocale }
      | { kind: "pref_ignored"; pref: OperatorLocale; served: OperatorLocale }
    >();
    expectTypeOf<LocaleRouteInput>().toEqualTypeOf<{
      url: URL;
      acceptLanguage: string | null;
      cookieHeader: string | null;
      requestKind: RequestKind;
      globalLaunch: boolean;
      open: Open;
      secure: boolean;
      ignorePref?: boolean;
    }>();
    expectTypeOf<LocaleRouteDecision>().toEqualTypeOf<
      | { kind: "redirect"; status: 307; location: string; headers: Readonly<Record<string, string>>; signal: LocaleSignal | null }
      | { kind: "pass"; setCookie: string | null; signal: LocaleSignal | null }
    >();
    expectTypeOf(resolveLocaleRoute).toEqualTypeOf<(input: LocaleRouteInput) => LocaleRouteDecision>();
    expectTypeOf(encodeSignalHash).toEqualTypeOf<(signal: Extract<LocaleSignal, { kind: "auto_route" }>) => string>();
    expectTypeOf(encodeSignalMeta).toEqualTypeOf<
      (signal: Extract<LocaleSignal, { kind: "switch" | "pref_ignored" }>) => string
    >();
    expectTypeOf(parseLocaleSignal).toEqualTypeOf<
      (raw: { hash?: string | null; meta?: string | null }) => LocaleSignal | null
    >();
    expectTypeOf(injectLocaleSignalMeta).toEqualTypeOf<(response: Response, signal: LocaleSignal | null) => Response>();

    expectTypeOf(LocaleSignalBeacon).toEqualTypeOf<(props: { open: Open }) => null>();
    expectTypeOf<ClientLocaleTransition>().toEqualTypeOf<{
      writeCookie: OperatorLocale | null;
      signal: Extract<LocaleSignal, { kind: "switch" }> | null;
    }>();
    expectTypeOf(clientLocaleTransition).toEqualTypeOf<
      (input: { prevPath: string; nextPath: string; cookieValue: string | null; open: Open }) => ClientLocaleTransition
    >();
    expectTypeOf(signalToEvent).returns.toEqualTypeOf<
      | { name: "locale_auto_route"; params: { locale: OperatorLocale; browser_lang: string } }
      | { name: "locale_switch"; params: { from: OperatorLocale; to: OperatorLocale } }
      | { name: "locale_pref_ignored"; params: { pref: OperatorLocale; served: OperatorLocale } }
    >();
    expectTypeOf<AnalyticsEventParamMap["locale_auto_route"]>().toEqualTypeOf<{ locale: OperatorLocale; browser_lang: string }>();
    expectTypeOf<AnalyticsEventParamMap["locale_switch"]>().toEqualTypeOf<{ from: OperatorLocale; to: OperatorLocale }>();
    expectTypeOf<AnalyticsEventParamMap["locale_pref_ignored"]>().toEqualTypeOf<{ pref: OperatorLocale; served: OperatorLocale }>();

    expectTypeOf<ExpressionLocale>().toEqualTypeOf<"en" | "ja">();
    expectTypeOf<Sourced<string>>().toEqualTypeOf<{ value: string; sources: readonly string[] }>();
    expectTypeOf<ExpressionPoem>().toEqualTypeOf<{ no: number; lines: readonly [string, string, string] }>();
    expectTypeOf(omikujiExpressions).toEqualTypeOf<(locale: ExpressionLocale) => OmikujiExpressionPack>();
    expectTypeOf(featureExpressions).toEqualTypeOf<(locale: ExpressionLocale) => FeatureExpressionPack>();
    expectTypeOf(expressionPackViolations).toEqualTypeOf<
      (locale: ExpressionLocale, ko?: OmikujiSlipPool) => readonly ExpressionViolation[]
    >();
    expectTypeOf<ExpressionViolation>().toEqualTypeOf<{ locale: ExpressionLocale; path: string; rule: string; detail: string }>();
    expectTypeOf(collectExpressionSources).toEqualTypeOf<() => readonly ExpressionSourceEntry[]>();
    expectTypeOf<ExpressionSourceEntry>().toEqualTypeOf<{ locale: ExpressionLocale; path: string; url: string }>();

    expectTypeOf<DrawLocale>().toEqualTypeOf<"ko" | "en" | "ja">();
    expectTypeOf(localizeSlip).toEqualTypeOf<(outcome: SlipOutcome, locale: DrawLocale) => LocalizedSlipView>();
    expectTypeOf(drawLocalizedSlip).toEqualTypeOf<
      (input: { requestKey: string; locale: DrawLocale; random: RandomSource; pool?: OmikujiSlipPool }) => {
        outcome: SlipOutcome;
        view: LocalizedSlipView;
      }
    >();
    expectTypeOf(seedOfRequestKey).toEqualTypeOf<(requestKey: string) => number>();
  });
});

describe("ADR-0074 상수의 값", () => {
  it("운영자 언어·쿠키·신호 이름", () => {
    expect(OPERATOR_LOCALES).toEqual(["ko", "en", "ja", "zh-hant", "th", "vi"]);
    expect(LOCALE_PREF_COOKIE).toBe("cf_locale");
    expect(LOCALE_PREF_MAX_AGE_S).toBe(31_536_000);
    expect(LOCALE_SIGNAL_HASH_KEY).toBe("cf-lr");
    expect(LOCALE_SIGNAL_META_NAME).toBe("cf-locale-signal");
  });

  it("표현 자료의 언어·기능 키·남의 풍습 이름", () => {
    expect(EXPRESSION_LOCALES).toEqual(["en", "ja"]);
    expect(FEATURE_EXPRESSION_KEYS).toEqual(["tojeong", "ddi_samjae", "manseryeok", "iljin", "taekil"]);
    expect(FOREIGN_CUSTOM_FEATURE_NAME_TERMS).toEqual(["\u5384\u5e74", "\u516d\u66dc", "\u5927\u5b89", "yakudoshi", "rokuyo"]);
    expect(Array.isArray(EXPRESSION_FORBIDDEN_TERMS_EN)).toBe(true);
    expect(Array.isArray(EXPRESSION_FORBIDDEN_TERMS_JA)).toBe(true);
  });

  it("한글 정규식은 한글에만 맞는다", () => {
    expect(HANGUL_PATTERN.test("오")).toBe(true);
    expect(HANGUL_PATTERN.test("お")).toBe(false);
  });

  it("자료 파일 목록이 실제 파일을 가리킨다", () => {
    expect(OMIKUJI_EXPRESSION_FILES.length).toBeGreaterThan(0);
    expect(OMIKUJI_EXPRESSION_FILES.filter((file) => !existsSync(join(REPO_ROOT, file)))).toEqual([]);
  });

  it("언어마다 자기 자료를 내고 등급·항목·기능 키를 모두 갖는다", () => {
    expect(omikujiExpressions("en")).toBe(OMIKUJI_EXPRESSIONS_EN);
    expect(omikujiExpressions("ja")).toBe(OMIKUJI_EXPRESSIONS_JA);
    expect(featureExpressions("en")).toBe(FEATURE_EXPRESSIONS_EN);
    expect(featureExpressions("ja")).toBe(FEATURE_EXPRESSIONS_JA);
    for (const locale of EXPRESSION_LOCALES) {
      const pack = omikujiExpressions(locale);
      expect(pack.locale).toBe(locale);
      expect(Object.keys(pack.grades)).toEqual([...OMIKUJI_SLIP_GRADES]);
      expect(Object.keys(pack.items)).toEqual([...OMIKUJI_FORTUNE_ITEMS]);
      expect(Object.keys(featureExpressions(locale))).toEqual([...FEATURE_EXPRESSION_KEYS]);
    }
  });

  it("요청 키 시드는 FNV-1a 32비트다", () => {
    expect(seedOfRequestKey("")).toBe(2_166_136_261);
    // FNV 공개 시험 값: "a" → 0xe40c292c, "foobar" → 0xbf9cf968
    expect(seedOfRequestKey("a")).toBe(0xe40c292c);
    expect(seedOfRequestKey("foobar")).toBe(0xbf9cf968);
  });

  it("언어 이벤트 셋의 칸과 허용 값", () => {
    expect(ANALYTICS_EVENT_PARAMS.locale_auto_route).toEqual(["locale", "browser_lang"]);
    expect(ANALYTICS_EVENT_PARAMS.locale_switch).toEqual(["from", "to"]);
    expect(ANALYTICS_EVENT_PARAMS.locale_pref_ignored).toEqual(["pref", "served"]);
    expect(ANALYTICS_EVENT_PARAM_VALUES.locale_auto_route).toEqual({ locale: OPERATOR_LOCALES });
    expect(ANALYTICS_EVENT_PARAM_VALUES.locale_switch).toEqual({ from: OPERATOR_LOCALES, to: OPERATOR_LOCALES });
    expect(ANALYTICS_EVENT_PARAM_VALUES.locale_pref_ignored).toEqual({ pref: OPERATOR_LOCALES, served: OPERATOR_LOCALES });
    expect(sanitizeEventParams("locale_auto_route", { locale: "ja", browser_lang: "ja" })).toEqual({ locale: "ja", browser_lang: "ja" });
    expect(sanitizeEventParams("locale_switch", { from: "en", to: "xx" as OperatorLocale })).toBeNull();
  });

  it("요청 흉내 헤더", () => {
    expect(NEXT_PREFETCH_HEADERS).toEqual({ RSC: "1", "Next-Router-Prefetch": "1", "Sec-Fetch-Dest": "empty" });
    expect(NEXT_RSC_NAV_HEADERS).toMatchObject({ RSC: "1", "Sec-Fetch-Dest": "empty" });
    expect(JSON.parse(decodeURIComponent(NEXT_RSC_NAV_HEADERS["Next-Router-State-Tree"] ?? ""))).toEqual(["", {}]);
    expect(BROWSER_PRERENDER_HEADERS).toEqual({ "Sec-Fetch-Dest": "document", "Sec-Purpose": "prefetch;prerender" });
  });
});

/** 몸통을 채우는 뒤 작업이 이 묶음을 지운다. */
describe("스텁은 인수 시험을 거짓으로 통과시키지 않는다", () => {
  it("쿠키·켤 언어·헤더 칸을 줘도 응답이 지금과 같다", async () => {
    const base = await entryResponseForTest({ url: "/", acceptLanguage: "en" });
    const extended = await entryResponseForTest({
      url: "/",
      acceptLanguage: "en",
      cookie: "cf_locale=ko",
      enabledLocales: "ko,en,ja",
      ignorePref: true,
      headers: { ...NEXT_PREFETCH_HEADERS },
    });
    if (base === "pass" || extended === "pass") throw new Error("영어 브라우저의 첫 주소는 넘김 응답이어야 한다");
    expect(extended.status).toBe(base.status);
    expect([...extended.headers]).toEqual([...base.headers]);
  });

  it("언어 진입 응답 본문에 hreflang 이 없다", async () => {
    const response = await localeRouteResponseForTest({ url: "/ko" });
    expect((await response.text()).match(/hreflang/gi) ?? []).toHaveLength(0);
  });

  it("출처 목록이 비어 있다", () => {
    expect(collectExpressionSources()).toEqual([]);
  });

  it("화면 안 언어 이동이 쿠키도 신호도 내지 않는다", () => {
    expect(clientLocaleTransition({ prevPath: "/en", nextPath: "/ko", cookieValue: "en", open: ["ko", "en"] })).toEqual({
      writeCookie: null,
      signal: null,
    });
  });
});
