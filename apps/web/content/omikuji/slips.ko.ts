/**
 * 오미쿠지 쪽지의 등급·항목·확률표와 문구 풀이다 (ADR-0069 6절).
 *
 * 등급 순서·항목 순서·확률표는 ADR 값 그대로다. 바꾸면 ADR 과 시험을 함께 고친다.
 * 문구 풀(`OMIKUJI_SLIP_POOL_KO`)과 금지어 목록·검사 함수는 아직 스텁이다. 문구를 채우는 task 가 내용을 넣는다.
 */

export const OMIKUJI_SLIP_GRADES = [
  "daikichi",
  "kichi",
  "chukichi",
  "shokichi",
  "hankichi",
  "suekichi",
  "sueshokichi",
  "shokyo",
  "kyo",
  "daikyo",
] as const;

export type OmikujiSlipGrade = (typeof OMIKUJI_SLIP_GRADES)[number];

/**
 * 등급의 한국어 이름과 쪽지에 찍는 한자 라벨이다.
 * 한자 라벨은 ADR 이 정한 데이터 값이라 코드 점 이스케이프로 적는다(대길·길·중길·소길·반길·말길·말소길·소흉·흉·대흉).
 */
export const OMIKUJI_SLIP_GRADE_LABELS: Readonly<Record<OmikujiSlipGrade, { ko: string; hanja: string }>> = {
  daikichi: { ko: "대길", hanja: "\u5927\u5409" },
  kichi: { ko: "길", hanja: "\u5409" },
  chukichi: { ko: "중길", hanja: "\u4e2d\u5409" },
  shokichi: { ko: "소길", hanja: "\u5c0f\u5409" },
  hankichi: { ko: "반길", hanja: "\u534a\u5409" },
  suekichi: { ko: "말길", hanja: "\u672b\u5409" },
  sueshokichi: { ko: "말소길", hanja: "\u672b\u5c0f\u5409" },
  shokyo: { ko: "소흉", hanja: "\u5c0f\u51f6" },
  kyo: { ko: "흉", hanja: "\u51f6" },
  daikyo: { ko: "대흉", hanja: "\u5927\u51f6" },
};

/** 등급별 확률(만분율). 합은 10000 이다. */
export const OMIKUJI_SLIP_GRADE_WEIGHTS: Readonly<Record<OmikujiSlipGrade, number>> = {
  daikichi: 1000,
  kichi: 1600,
  chukichi: 1400,
  shokichi: 1400,
  hankichi: 800,
  suekichi: 1000,
  sueshokichi: 800,
  shokyo: 1000,
  kyo: 700,
  daikyo: 300,
};

/** 흉 쪽 등급이다. 이 등급의 문구는 `HYUNG_SLIP_FORBIDDEN_TERMS` 를 쓰지 않는다. */
export const OMIKUJI_HYUNG_SLIP_GRADES: readonly OmikujiSlipGrade[] = ["shokyo", "kyo", "daikyo"];

export const OMIKUJI_FORTUNE_ITEMS = ["wish", "waiting", "lost", "travel", "business", "study", "love", "health"] as const;

export type OmikujiFortuneItem = (typeof OMIKUJI_FORTUNE_ITEMS)[number];

export const OMIKUJI_FORTUNE_ITEM_LABELS: Readonly<Record<OmikujiFortuneItem, string>> = {
  wish: "소원",
  waiting: "기다리는 사람",
  lost: "잃은 물건",
  travel: "여행",
  business: "장사",
  study: "학업",
  love: "연애",
  health: "건강",
};

/** 쪽지 머리의 시조 한 수다. `no` 는 등급 안에서 1부터 센다. */
export interface OmikujiPoem {
  no: number;
  chojang: string;
  jungjang: string;
  jongjang: string;
}

/** 쪽지 그림 한 장이다. `no` 는 등급 안에서 1부터 센다. */
export interface OmikujiArt {
  no: number;
  src: string;
  alt: string;
}

export interface OmikujiSlipPool {
  lines: Readonly<Record<OmikujiSlipGrade, Readonly<Record<OmikujiFortuneItem, readonly string[]>>>>;
  poems: Readonly<Record<OmikujiSlipGrade, readonly OmikujiPoem[]>>;
  art: Readonly<Record<OmikujiSlipGrade, readonly OmikujiArt[]>>;
}

function emptyLines(): Record<OmikujiFortuneItem, readonly string[]> {
  return Object.fromEntries(OMIKUJI_FORTUNE_ITEMS.map((item) => [item, []])) as unknown as Record<OmikujiFortuneItem, readonly string[]>;
}

function perGrade<T>(make: () => T): Record<OmikujiSlipGrade, T> {
  return Object.fromEntries(OMIKUJI_SLIP_GRADES.map((grade) => [grade, make()])) as Record<OmikujiSlipGrade, T>;
}

/** 스텁: 등급·항목 칸만 있고 문구·시조·그림은 비어 있다. */
export const OMIKUJI_SLIP_POOL_KO: OmikujiSlipPool = {
  lines: perGrade(emptyLines),
  poems: perGrade(() => []),
  art: perGrade(() => []),
};

/** 스텁: 흉 쪽지 문구가 쓰면 안 되는 말. 문구 task 가 채운다. */
export const HYUNG_SLIP_FORBIDDEN_TERMS: readonly string[] = [];

/** 스텁: 건강 항목 문구가 쓰면 안 되는 말. 문구 task 가 채운다. */
export const HEALTH_FORBIDDEN_TERMS: readonly string[] = [];

/** 스텁: 문구 풀의 잘못을 사람이 읽을 문장으로 돌려준다. 지금은 아무것도 보지 않는다. */
export function validateOmikujiSlips(_pool: OmikujiSlipPool): string[] {
  return [];
}
