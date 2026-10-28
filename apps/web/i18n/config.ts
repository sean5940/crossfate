import type { Locale } from "@crossfate/narrate";

/**
 * 화면 언어 설정.
 *
 * 한국어는 주소에 접두어를 붙이지 않는다(/result/...). 이미 공유된 링크가
 * 깨지지 않게 next.config 의 rewrite 가 안쪽에서 /ko 아래로 돌려 준다.
 * 다른 언어는 /en/result/... 처럼 접두어를 붙인다.
 *
 * 번역을 검수하기 전까지는 enabled 를 끈다. 꺼진 언어 주소는 rewrite 에서
 * 빠지지 않아 /ko 아래로 넘어가고, 거기서 찾을 페이지가 없어 404 가 된다.
 *
 * next.config 가 이 파일을 읽는다. 런타임 import 를 두지 않는다(타입만).
 */
export const DEFAULT_LOCALE: Locale = "ko";

interface LocaleSetting {
  /** html lang 과 hreflang 에 쓰는 BCP 47 태그. */
  lang: string;
  dir: "ltr" | "rtl";
  enabled: boolean;
}

export const LOCALE_SETTINGS: Record<Locale, LocaleSetting> = {
  ko: { lang: "ko", dir: "ltr", enabled: true },
  en: { lang: "en", dir: "ltr", enabled: false },
  ja: { lang: "ja", dir: "ltr", enabled: false },
  "zh-hant": { lang: "zh-Hant", dir: "ltr", enabled: false },
  "zh-hans": { lang: "zh-Hans", dir: "ltr", enabled: false },
  th: { lang: "th", dir: "ltr", enabled: false },
  vi: { lang: "vi", dir: "ltr", enabled: false },
  id: { lang: "id", dir: "ltr", enabled: false },
  ar: { lang: "ar", dir: "rtl", enabled: false },
};

/**
 * 검수용 미리보기. 빌드할 때 `NEXT_PUBLIC_PREVIEW_LOCALES=en,ja`(또는 `all`)를 주면
 * 꺼 둔 언어도 켠 것처럼 동작한다. 원어민 검토자에게 버전 미리보기 주소로 보여
 * 줄 때 쓴다. 운영 배포에서는 주지 않는다. 빌드 때 코드에 박힌다.
 */
const PREVIEW = (process.env.NEXT_PUBLIC_PREVIEW_LOCALES ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export const ENABLED_LOCALES = (Object.keys(LOCALE_SETTINGS) as Locale[]).filter(
  (l) => LOCALE_SETTINGS[l].enabled || PREVIEW.includes("all") || PREVIEW.includes(l),
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- TASK-0a 스텁. env 는 TASK-1 이 쓴다
export function isEnabledLocale(value: string, env?: Readonly<Record<string, string | undefined>>): value is Locale {
  return (ENABLED_LOCALES as string[]).includes(value);
}

/** 언어에 맞는 주소. 한국어는 접두어를 붙이지 않는다. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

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
  const keep = [...ENABLED_LOCALES, "_next", "api", "favicon\\.ico"].join("|");
  const first = `(?!(?:${keep})(?:/|$))[^/]+`;
  return [
    { source: "/", destination: `/${DEFAULT_LOCALE}` },
    {
      source: `/:first(${first})/:rest*`,
      destination: `/${DEFAULT_LOCALE}/:first/:rest*`,
    },
  ];
}

// --- TASK-0a 스텁. 아래 몸체는 TASK-1 이 채운다 ---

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

export class EnabledLocalesError extends Error {}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- TASK-0a 스텁
export function parseEnabledLocales(raw: string | undefined): readonly SupportedLocale[] {
  return [];
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- TASK-0a 스텁
export function enabledLocales(env?: Readonly<Record<string, string | undefined>>): readonly SupportedLocale[] {
  return [];
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- TASK-0a 스텁
export function isSupportedLocale(raw: string): raw is SupportedLocale {
  return false;
}
