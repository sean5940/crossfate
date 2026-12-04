/**
 * seo-geo-aeo 인수 테스트가 함께 쓰는 상수.
 * 기대값은 구현 모듈에서 계산하지 않고 리터럴로 둔다.
 */

export const PROD_ORIGIN = "https://crossfate.example";
export const OTHER_ORIGIN = "https://preview.crossfate-staging.example";

export const ENV_OPS = { ENABLED_LOCALES: "ko,en" } as const;
export const ENV_JA = { ENABLED_LOCALES: "ko,en,ja" } as const;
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

// 출처: packages/narrate/src/locales/{ko,en}/types.json 의 names.*.name (32개씩)
export const TYPE_NAMES: Record<"ko" | "en", readonly string[]> = {
  ko: [
    "구름을 딛는 매",
    "새벽의 제비",
    "노을빛 표범",
    "불꽃 수탉",
    "저녁의 두루미",
    "봄바람 나비",
    "서리 맞은 학",
    "아침의 사슴",
    "금빛 사자",
    "이른 볕의 말",
    "옥빛 공작",
    "첫 봄의 범",
    "늦가을 기러기",
    "아침 강의 잉어",
    "겨울 소나무 까치",
    "돌 위의 황금 벌",
    "안개 속 여우",
    "이슬 젖은 수달",
    "밤의 부엉이",
    "댓잎 그늘 고양이",
    "구름 아래 담비",
    "봄 여울 다람쥐",
    "깊은 못의 구렁이",
    "새벽 뜰의 두꺼비",
    "무쇠빛 오소리",
    "이른 서리 살쾡이",
    "묵은 바위 거북",
    "첫눈의 다람쥐",
    "산그늘 곰",
    "이른 들녘 소",
    "천년 못의 조개",
    "옛 뜰의 반딧불이",
  ],
  en: [
    "Cloudstride Hawk",
    "Dawn Swallow",
    "Dusk Leopard",
    "Flame Rooster",
    "Evening Crane",
    "Spring Breeze Butterfly",
    "Frostwing Crane",
    "Morning Deer",
    "Golden Lion",
    "Early Sun Horse",
    "Jade Peacock",
    "First Spring Tiger",
    "Late Autumn Goose",
    "Morning River Carp",
    "Winter Pine Magpie",
    "Golden Stone Bee",
    "Mist Fox",
    "Dewdrop Otter",
    "Midnight Owl",
    "Bamboo Shade Cat",
    "Cloudshadow Marten",
    "Spring Brook Squirrel",
    "Deep Pool Serpent",
    "Dawn Garden Toad",
    "Iron Badger",
    "Early Frost Lynx",
    "Old Rock Turtle",
    "First Snow Squirrel",
    "Mountain Shade Bear",
    "Early Field Ox",
    "Ancient Pond Clam",
    "Old Garden Firefly",
  ],
};

/** type/[slug]/page.tsx 의 toSlug 사본. 규칙은 같지만 코드는 따로 둔다. */
export function toSlug(name: string): string {
  return encodeURIComponent(name.replace(/\s+/g, "-"));
}

export const TYPE_SLUGS: Record<"ko" | "en", readonly string[]> = {
  ko: TYPE_NAMES.ko.map(toSlug),
  en: TYPE_NAMES.en.map(toSlug),
};

// 근거: lib/legal.ts 의 live 판이 KR/ko 하나뿐이다.
export const LEGAL_PATHS: Record<string, readonly string[]> = {
  ko: ["/legal/terms", "/legal/privacy", "/legal/refund"],
  en: [],
};

/** 지원 언어 9개. 구현의 목록을 읽지 않고 리터럴로 둔다. */
export const SUPPORTED_LOCALES_LIT: readonly string[] = ["ko", "en", ...OFF_LOCALES];

// 출처: apps/web/lib/systemGuide.ts 의 SYSTEM_SLUGS. 같은지는 env 테스트가 본다.
export const SYSTEM_SLUGS: readonly string[] = ["saju", "thai", "western", "numerology"];

// 출처: apps/web/i18n/ko/compares.json 의 slug. 같은지는 env 테스트가 본다.
export const COMPARE_SLUGS: readonly string[] = [
  "saju-vs-thai",
  "saju-vs-western",
  "thai-vs-western",
  "saju-vs-numerology",
  "thai-vs-numerology",
  "western-vs-numerology",
];

export const N_SYS = SYSTEM_SLUGS.length;
export const N_CMP = COMPARE_SLUGS.length;

export const SYSTEM_PATHS: readonly string[] = SYSTEM_SLUGS.map((slug) => `/system/${slug}`);
export const COMPARE_PATHS: readonly string[] = COMPARE_SLUGS.map((slug) => `/compare/${slug}`);

// 출처: apps/web/i18n/en/ui.json 에서 확인한 페이지 제목 키만 둔다.
export const EN_HEADING_KEYS = ["home.title", "systemPage.title", "comparePage.titlePair", "comparePage.titleQuestion"] as const;
