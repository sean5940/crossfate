import type { Locale } from "@crossfate/narrate";

/**
 * 화면 언어 설정.
 *
 * 한국어는 주소에 접두어를 붙이지 않는다(/result/...). 이미 공유된 링크가
 * 깨지지 않게 next.config 의 rewrite 가 안쪽에서 /ko 아래로 돌려 준다.
 * 다른 언어는 /en/result/... 처럼 접두어를 붙인다.
 *
 * 어느 언어를 켤지는 환경값이 정한다(아래 enabledLocales). 번역을 검수하기 전까지는
 * 켜지 않는다. 꺼진 언어 주소는 rewrite 에서 빠지지 않아 /ko 아래로 넘어가고
 * 거기서 찾을 페이지가 없어 404 가 된다.
 *
 * next.config 가 이 파일을 읽는다. 런타임 import 를 두지 않는다(타입만).
 */
export const DEFAULT_LOCALE: Locale = "ko";

interface LocaleSetting {
  /** html lang 과 hreflang 에 쓰는 BCP 47 태그. */
  lang: string;
  dir: "ltr" | "rtl";
}

export const LOCALE_SETTINGS: Record<Locale, LocaleSetting> = {
  ko: { lang: "ko", dir: "ltr" },
  en: { lang: "en", dir: "ltr" },
  ja: { lang: "ja", dir: "ltr" },
  "zh-hant": { lang: "zh-Hant", dir: "ltr" },
  "zh-hans": { lang: "zh-Hans", dir: "ltr" },
  th: { lang: "th", dir: "ltr" },
  vi: { lang: "vi", dir: "ltr" },
  id: { lang: "id", dir: "ltr" },
  ar: { lang: "ar", dir: "rtl" },
};

export function isEnabledLocale(value: string, env?: Readonly<Record<string, string | undefined>>): value is Locale {
  return (enabledLocales(env) as readonly string[]).includes(value);
}

/** 화면이 있는 언어다. `OPERATOR_LOCALES`(i18n/locale-route.ts)와 같은 여섯이다. */
export type AppLocale = "ko" | "en" | "ja" | "zh-hant" | "th" | "vi";

export function isAppLocale(locale: string): locale is AppLocale {
  return copyLocaleOf(locale) === locale || ["ja", "zh-hant", "th", "vi"].includes(locale);
}

/** 화면이 없는 언어는 영어로 접는다. 그런 언어는 열지 않아 실제로는 닿지 않는다. */
export function appLocaleOf(locale: string): AppLocale {
  return isAppLocale(locale) ? locale : "en";
}

/** 결제·약관·검색 해설처럼 글이 한국어와 영어로만 있는 자리의 언어다. */
export type CopyLocale = "ko" | "en";

/** 한국어·영어 사전과 따로 둔 번역 파일을 쓰는 언어다(i18n/locale-screens.ts). */
export type TranslatedLocale = Exclude<AppLocale, CopyLocale>;

/** 번역이 없는 글을 어느 언어로 보일지 정한다. 한국어 화면이 아니면 영어다. 외국인에게 한국어를 보이지 않는다. */
export function copyLocaleOf(locale: string): CopyLocale {
  return locale === DEFAULT_LOCALE ? "ko" : "en";
}

/** 스위치 환경값. 넘기지 않으면 process.env 를 본다. */
export type SwitchEnv = Readonly<Record<string, string | undefined>>;

/**
 * 영어판 스위치. 환경값 GLOBAL_LAUNCH 가 'on' 이고 켜진 언어에 en 이 있을 때만 켠다(ADR-0014 2절).
 * 첫 진입의 en 이동을 켜는 스위치다. 영어 화면은 켜진 언어에 en 이 있으면 이 스위치와 상관없이 열린다.
 * env 를 넘기면 그 객체만, 안 넘기면 process.env 를 호출할 때마다 읽는다.
 * process.env.GLOBAL_LAUNCH 를 글자 그대로 적어야 Next 의 env 설정이 빌드 때 값을 치환한다.
 */
export function isGlobalLaunchEnabled(env?: SwitchEnv): boolean {
  const launch = (env ? env.GLOBAL_LAUNCH : process.env.GLOBAL_LAUNCH) === "on";
  return launch && isEnabledLocale("en", env);
}

/** 판매 스위치. 환경값 GLOBAL_SALES 가 'on' 이고 영어판 스위치가 켜졌을 때만 켠다(ADR-0014 2절). */
export function isGlobalSalesOpen(env?: SwitchEnv): boolean {
  const sales = (env ? env.GLOBAL_SALES : process.env.GLOBAL_SALES) === "on";
  return sales && isGlobalLaunchEnabled(env);
}

export class GlobalLaunchConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GlobalLaunchConfigError";
  }
}

/**
 * 스위치 조합이 어긋났는지 검사한다. 어긋나면 GlobalLaunchConfigError 를 던진다.
 * GLOBAL_LAUNCH=on 인데 켜진 언어에 en 이 없는 조합과 GLOBAL_SALES=on 인데 영어판 스위치가 꺼진 조합이 어긋난 조합이다.
 * 요청을 처리하는 동안은 부르지 않는다. 틀린 조합은 거기서 꺼짐으로 읽히고 빌드가 이 검사로 멈춘다.
 */
export function assertGlobalLaunchConfig(env?: SwitchEnv): void {
  const launch = (env ? env.GLOBAL_LAUNCH : process.env.GLOBAL_LAUNCH) === "on";
  if (launch && !isEnabledLocale("en", env)) {
    throw new GlobalLaunchConfigError(`GLOBAL_LAUNCH=on 인데 ${ENABLED_LOCALES_ENV} 에 en 이 없습니다`);
  }
  const sales = (env ? env.GLOBAL_SALES : process.env.GLOBAL_SALES) === "on";
  if (sales && !isGlobalLaunchEnabled(env)) {
    throw new GlobalLaunchConfigError("GLOBAL_SALES=on 인데 영어판 스위치(GLOBAL_LAUNCH=on 과 en 켜짐)가 꺼져 있습니다");
  }
}

/**
 * 결제·광고·열어보기처럼 한국어와 영어로만 여는 자리에서 그 언어가 켜졌는지 본다. ko 는 늘 켜져 있다.
 * en 은 ENABLED_LOCALES 에 들어 있을 때만 켜진 것으로 본다(ADR-0014 2절).
 */
export function isLocaleEnabled(locale: string, env?: SwitchEnv): locale is CopyLocale {
  if (locale !== DEFAULT_LOCALE && locale !== "en") return false;
  return isEnabledLocale(locale, env);
}

/** 언어에 맞는 주소. 한국어는 접두어를 붙이지 않는다. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** 로케일 접두어가 아닌 첫 조각. 첫 진입 이동과 기본 언어 rewrite 가 같이 쓴다. */
export const NON_LOCALE_FIRST_SEGMENTS: readonly string[] = [
  "_next",
  "api",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
];

/**
 * 접두어 없는 주소를 기본 언어 아래로 돌리는 rewrite 규칙.
 *
 * 켜진 언어의 접두어, 기본 언어 접두어, Next 내부 경로는 건드리지 않는다.
 * 정적 파일(/types/*.webp 등)은 afterFiles 단계라 이 규칙보다 먼저 나간다.
 *
 * 첫 칸(:first)과 나머지(:rest*)를 나눠 적는다. OpenNext 라우팅은 목적지를
 * 만들 때 매개변수를 한 칸짜리로만 받아서 "/:path(.+)" 하나로 적으면
 * /system/saju 처럼 두 칸 이상인 주소에서 500 이 났다. Next 개발 서버는
 * 받아 줘서 드러나지 않았다.
 */
export function defaultLocaleRewrites() {
  const keep = [...enabledLocales(), ...NON_LOCALE_FIRST_SEGMENTS.map((s) => s.replace(/\./g, "\\."))].join("|");
  const first = `(?!(?:${keep})(?:/|$))[^/]+`;
  return [
    { source: "/", destination: `/${DEFAULT_LOCALE}` },
    {
      source: `/:first(${first})/:rest*`,
      destination: `/${DEFAULT_LOCALE}/:first/:rest*`,
    },
  ];
}

export type SupportedLocale = Locale;

/** 지원 언어 9개. narrate 의 LOCALES 와 같은 순서다. next.config 가 읽으므로 런타임 import 없이 적는다. */
export const SUPPORTED_LOCALES: readonly SupportedLocale[] = [
  "ko",
  "en",
  "ja",
  "zh-hant",
  "zh-hans",
  "th",
  "vi",
  "id",
  "ar",
];

export const ENABLED_LOCALES_ENV = "ENABLED_LOCALES";

export class EnabledLocalesError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnabledLocalesError";
  }
}

/**
 * 환경값 문자열에서 켜진 언어를 읽는다. 쉼표로 나눠 앞뒤 공백과 빈 조각을 버리고
 * 겹침을 합친다. 결과는 SUPPORTED_LOCALES 순서다. 값이 없거나 비면 한국어만 켠다.
 * 지원하지 않는 언어가 있거나 한국어가 빠져 있으면 EnabledLocalesError 를 던진다.
 */
export function parseEnabledLocales(raw: string | undefined): readonly SupportedLocale[] {
  if (raw === undefined || raw.trim() === "") return [DEFAULT_LOCALE];
  const parts = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const unknown = parts.filter((p) => !isSupportedLocale(p));
  if (unknown.length > 0) {
    throw new EnabledLocalesError(`${ENABLED_LOCALES_ENV} 에 지원하지 않는 언어가 있습니다: ${unknown.join(", ")}`);
  }
  const set = new Set(parts);
  if (!set.has(DEFAULT_LOCALE)) {
    throw new EnabledLocalesError(`${ENABLED_LOCALES_ENV} 에는 ${DEFAULT_LOCALE} 가 반드시 들어가야 합니다: ${raw}`);
  }
  return SUPPORTED_LOCALES.filter((l) => set.has(l));
}

/**
 * 켜진 언어. env 를 넘기면 그 객체에서, 아니면 process.env 에서 읽는다.
 * 호출할 때마다 계산한다. 모듈 최상위에 캐시하지 않는다.
 * ENABLED_LOCALES 만 읽는다. 영어판 스위치(GLOBAL_LAUNCH)는 켜진 언어를 바꾸지 않는다.
 * process.env.ENABLED_LOCALES 를 글자 그대로 적어야 Next 의 env 설정이 빌드 때 값을 치환한다.
 */
export function enabledLocales(env?: Readonly<Record<string, string | undefined>>): readonly SupportedLocale[] {
  return parseEnabledLocales(env ? env[ENABLED_LOCALES_ENV] : process.env.ENABLED_LOCALES);
}

/**
 * 빌드 때 번들에 박을 환경값. next.config 의 env 에 넘긴다.
 * 두 스위치는 원값이 on 일 때만 싣는다. 틀린 조합은 여기서 거르지 않고 generateStaticParams 의 검사가 빌드를 멈춘다.
 */
export function enabledLocalesBuildEnv(): Record<string, string> {
  const built: Record<string, string> = { [ENABLED_LOCALES_ENV]: enabledLocales().join(",") };
  if (process.env.GLOBAL_LAUNCH === "on") built.GLOBAL_LAUNCH = "on";
  if (process.env.GLOBAL_SALES === "on") built.GLOBAL_SALES = "on";
  return built;
}

export function isSupportedLocale(raw: string): raw is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(raw);
}
