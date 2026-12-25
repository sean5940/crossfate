/**
 * seo-geo-aeo 인수 테스트가 함께 쓰는 상수.
 * 기대값은 구현(`server/seo`·`server/guides`)에서 계산하지 않는다. 기존 slug 목록 모듈(유형·체계 해설·비교)만 원문 1절대로 직접 읽는다.
 */

import { typeNames } from "../../../../packages/narrate/src/index";
import { getMessages } from "../../../../apps/web/i18n/messages";
import { SYSTEM_SLUGS as SYSTEM_SLUGS_SOURCE } from "../../../../apps/web/lib/systemGuide";
import { toSlug } from "../../../../apps/web/lib/typeSlug";

export const PROD_ORIGIN = "https://crossfate.example";
export const OTHER_ORIGIN = "https://preview.crossfate-staging.example";

export const ENV_OPS = { ENABLED_LOCALES: "ko,en" } as const;
export const ENV_JA = { ENABLED_LOCALES: "ko,en,ja" } as const;
/** 해설 글이 있어야 하는 언어다. 글 출처의 차례와 같고 언어마다 열 편이다. */
export const GUIDE_LANGS = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
/** 해설 글이 있는 언어를 모두 켠 설정이다. */
export const ENV_GUIDES = { ENABLED_LOCALES: GUIDE_LANGS.join(",") } as const;
export const ENV_KO = {} as const;

/** 지원 언어 9개에서 ko·en 을 뺀 7개. */
export const OFF_LOCALES = ["ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"] as const;
/** OFF_LOCALES 에서 ja 까지 뺀 6개. */
export const OFF_LOCALES_JA = ["zh-hant", "zh-hans", "th", "vi", "id", "ar"] as const;

export const ROBOTS_UAS = [
  "*",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "CCBot",
  "Googlebot",
  "Yeti",
] as const;

// 원문 테스트 계획 1절 「slug 목록」: 기존 slug 목록 모듈을 직접 읽는다(에픽 전 코드에도 있는 모듈이라 골든 렌더에서도 읽힌다).
// 유형 이름은 packages/narrate 의 typeNames, slug 규칙은 apps/web/lib/typeSlug 의 toSlug 다.
export const TYPE_NAMES: Record<"ko" | "en", readonly string[]> = {
  ko: Object.values(typeNames("ko")).map((t) => t.name),
  en: Object.values(typeNames("en")).map((t) => t.name),
};

export { toSlug };

/**
 * 유형 페이지 slug. 한국어판은 한국어 이름, 영어판은 영어 이름으로 만든다(실제 라우트가 그렇다).
 * 원문 1절은 언어 공통 목록 하나로 적었다. `publicPageSlugs('type')` 는 한국어 이름 기준이라 `TYPE_SLUGS.ko` 와 견준다.
 */
export const TYPE_SLUGS: Record<"ko" | "en", readonly string[]> = {
  ko: TYPE_NAMES.ko.map(toSlug),
  en: TYPE_NAMES.en.map(toSlug),
};

// 근거: lib/legal.ts 의 live 판. 처음에는 KR/ko 하나뿐이었고 global-launch TASK-8(c2eaf248)이
// 영어 약관 세 페이지를 공통 영어 판(GLOBAL.en)으로 열어 en 에도 같은 세 경로가 생겼다.
export const LEGAL_PATHS: Record<string, readonly string[]> = {
  ko: ["/legal/terms", "/legal/privacy", "/legal/refund"],
  en: ["/legal/terms", "/legal/privacy", "/legal/refund"],
};

/** 지원 언어 9개. 구현의 목록을 읽지 않고 리터럴로 둔다. */
export const SUPPORTED_LOCALES_LIT: readonly string[] = ["ko", "en", ...OFF_LOCALES];

// 출처: apps/web/lib/systemGuide.ts 의 SYSTEM_SLUGS 를 직접 읽는다.
export const SYSTEM_SLUGS: readonly string[] = [...SYSTEM_SLUGS_SOURCE];

// 출처: 한국어 비교 메시지(apps/web/i18n/ko/compares.json)의 slug 를 직접 읽는다.
export const COMPARE_SLUGS: readonly string[] = getMessages("ko").compares.map((c) => c.slug);

export const N_SYS = SYSTEM_SLUGS.length;
export const N_CMP = COMPARE_SLUGS.length;

export const SYSTEM_PATHS: readonly string[] = SYSTEM_SLUGS.map((slug) => `/system/${slug}`);
export const COMPARE_PATHS: readonly string[] = COMPARE_SLUGS.map((slug) => `/compare/${slug}`);

// 출처: apps/web/i18n/en/ui.json 에서 확인한 페이지 제목 키만 둔다.
export const EN_HEADING_KEYS = ["home.title", "systemPage.title", "comparePage.titlePair", "comparePage.titleQuestion"] as const;
