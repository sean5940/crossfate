/**
 * 테스트 계획 2·3절의 표(일본어 등급 이름, 출처 주소, 흉·건강 문구 기준)와 그 표로 자료를 보는 검사기다.
 * 앱의 검사 함수와 따로 두어 둘이 같은 실수를 하지 않게 한다. 한자는 저장소 관례대로 코드 점으로 적고 옆에 뜻을 단다.
 */

/** 등급 키마다의 일본어 이름이다. */
export const JA_GRADE_NAMES: Readonly<Record<string, string>> = {
  daikichi: "\u5927\u5409", // 대길
  kichi: "\u5409", // 길
  chukichi: "\u4e2d\u5409", // 중길
  shokichi: "\u5c0f\u5409", // 소길
  hankichi: "\u534a\u5409", // 반길
  suekichi: "\u672b\u5409", // 말길
  sueshokichi: "\u672b\u5c0f\u5409", // 말소길
  shokyo: "\u5c0f\u51f6", // 소흉
  kyo: "\u51f6", // 흉
  daikyo: "\u5927\u51f6", // 대흉
};

/** 테스트 계획 2절 「출처 확인 기록」 표의 주소 열이다. 영어 뽑기 자료의 셋은 산통점·내학·토정비결 항목으로 바꿨다(2026-12-24 확인). */
export const SOURCE_URLS: readonly string[] = [
  "https://encykorea.aks.ac.kr/Article/E0026384",
  "https://encykorea.aks.ac.kr/Article/E0012583",
  "https://encykorea.aks.ac.kr/Article/E0059207",
  "https://www.asoview.com/note/8185/",
  "https://allabout.co.jp/gm/gc/220579/2/",
  "https://sajuplus.com/jp/home",
  "https://sajuplus.com/en/tojeong-secret",
  "https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years",
  "https://www.data.go.kr/dataset/15012679/openapi.do",
  "https://www.gunghap.com/taekil/taekil_ilban.php3",
];

export const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;

type Locale = "en" | "ja";
interface ForbiddenTable {
  /** 상수 사본과 견줄 낱말이다. */
  terms: readonly string[];
  patterns: readonly RegExp[];
}

const words = (terms: readonly string[]) => terms.map((term) => new RegExp(`\\b${term}\\b`, "i"));
const parts = (terms: readonly string[]) => terms.map((term) => new RegExp(term, "u"));

const EN_MISFORTUNE = [
  "curse", "disaster", "catastrophe", "doom", "death", "die", "dies", "accident", "danger", "dangerous", "ruin",
  "evil spirit", "ward off", "right now", "buy", "purchase", "pay", "payment",
];
const EN_HEALTH = [
  "disease", "illness", "medicine", "medication", "pill", "drug", "treatment", "therapy", "doctor", "hospital", "cure", "symptom",
];
const JA_MISFORTUNE = [
  "\u4e0d\u5409", // 불길
  "\u707d\u3044", // 재앙
  "\u707d\u96e3", // 재난
  "\u546a\u3044", // 저주
  "\u6b7b", // 죽음
  "\u4e8b\u6545", // 사고
  "\u5371\u967a", // 위험
  "\u7834\u6ec5", // 파멸
  "\u5384\u6255\u3044", // 액막이
  "\u4eca\u3059\u3050", // 지금 당장
  "\u8cfc\u5165", // 구입
  "\u6c7a\u6e08", // 결제
];
const JA_HEALTH = [
  "\u85ac", // 약
  "\u6cbb\u7642", // 치료
  "\u8a3a\u5bdf", // 진찰
  "\u53d7\u8a3a", // 수진
  "\u75c5\u9662", // 병원
  "\u75c7\u72b6", // 증상
  "\u8a3a\u65ad", // 진단
  "\u75c5", // 병
];

/** `$` 와 엔은 숫자에 붙을 때만 값이라 낱말 목록이 아니라 정규식으로 본다. `diagnos` 는 접두로 본다. */
export const FORBIDDEN: Readonly<Record<Locale, { misfortune: ForbiddenTable; health: ForbiddenTable }>> = {
  en: {
    misfortune: { terms: EN_MISFORTUNE, patterns: [...words(EN_MISFORTUNE), /\$\s*\d|\d\s*\$/] },
    health: { terms: [...EN_HEALTH, "diagnos"], patterns: [...words(EN_HEALTH), /\bdiagnos/i] },
  },
  ja: {
    misfortune: { terms: JA_MISFORTUNE, patterns: [...parts(JA_MISFORTUNE), /[0-9\uff10-\uff19]\s*\u5186/] },
    health: { terms: JA_HEALTH, patterns: parts(JA_HEALTH) },
  },
};

/** 표의 금지 표현이 걸린 수다. */
export function forbiddenHits(table: ForbiddenTable, text: string): number {
  return table.patterns.filter((pattern) => pattern.test(text)).length;
}

/** 값 안의 문자열을 자리와 함께 모두 모은다. */
export function stringsOf(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => stringsOf(child, path === "" ? key : `${path}.${key}`));
}

/** 확률이나 뽑는 차례를 뜻하는 칸 이름이다. 표현 자료에는 없어야 한다. */
const DRAW_FIELD_NAMES = ["weight", "prob", "probability", "odds", "order", "rank", "stick"];

export function drawFieldPaths(value: unknown, path = ""): string[] {
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => {
    const here = path === "" ? key : `${path}.${key}`;
    return [...(DRAW_FIELD_NAMES.includes(key) ? [here] : []), ...drawFieldPaths(child, here)];
  });
}

/** 원문에서 같은 이름을 칸 이름으로 쓴 자리다. 줄 머리나 `{`·`,` 뒤에 오는 이름만 칸으로 본다. */
export function drawFieldsInSource(source: string): string[] {
  return source.match(new RegExp(`(?:^|[{,])\\s*["']?(?:${DRAW_FIELD_NAMES.join("|")})["']?\\s*:`, "gm")) ?? [];
}
