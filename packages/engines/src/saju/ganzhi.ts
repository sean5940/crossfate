/**
 * 간지 계산.
 *
 * 년주는 입춘, 월주는 절기를 경계로 삼는다. 여기 `yearPillar`·`monthPillar` 는
 * 절기가 드는 날짜(`solarTerms.ts` 가 태양 황경으로 계산)로만 가른다. 출생
 * 기둥은 `pillars.ts` 의 `computePillars` 가 KASI 절입 시각 표로 분 단위까지
 * 가르고 표에 없는 해나 출생 시각이 없을 때만 이 날짜 단위 계산을 쓴다.
 */

import { julianDayNumber } from "../julian";
import { sajuYearAt, solarTermIndexAt } from "../solarTerms";
import { tenGod, type TenGod } from "./tenGods";

/** 천간 열 글자. */
export const STEMS = [
  "갑", "을", "병", "정", "무", "기", "경", "신", "임", "계",
] as const;

/** 지지 열두 글자. */
export const BRANCHES = [
  "자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해",
] as const;

export type Stem = (typeof STEMS)[number];
export type Branch = (typeof BRANCHES)[number];
export type Element = "목" | "화" | "토" | "금" | "수";
export type Polarity = "양" | "음";

/** 천간의 오행. 인덱스는 STEMS와 같다. */
const STEM_ELEMENTS: Element[] = [
  "목", "목", "화", "화", "토", "토", "금", "금", "수", "수",
];

/** 지지의 오행. 인덱스는 BRANCHES와 같다. */
const BRANCH_ELEMENTS: Element[] = [
  "수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수",
];

export function stemElement(stem: Stem): Element {
  return STEM_ELEMENTS[STEMS.indexOf(stem)]!;
}

export function branchElement(branch: Branch): Element {
  return BRANCH_ELEMENTS[BRANCHES.indexOf(branch)]!;
}

/** 천간은 짝수 인덱스가 양이다. */
export function stemPolarity(stem: Stem): Polarity {
  return STEMS.indexOf(stem) % 2 === 0 ? "양" : "음";
}

/** 지지마다 가장 센 지장간(정기)의 천간. */
export const BRANCH_MAIN_STEM: Readonly<Record<Branch, Stem>> = {
  자: "계",
  축: "기",
  인: "갑",
  묘: "을",
  진: "무",
  사: "병",
  오: "정",
  미: "기",
  신: "경",
  유: "신",
  술: "무",
  해: "임",
};

/** 지지의 음양. 순번이 아니라 정기 천간의 음양을 따라 자·오는 음이고 사·해는 양이다. */
export function branchPolarity(branch: Branch): Polarity {
  return stemPolarity(BRANCH_MAIN_STEM[branch]);
}

/** 일간에서 본 지지의 십신. 지지의 음양은 `branchPolarity` 를 따른다. */
export function branchTenGod(dayMaster: Stem, branch: Branch): TenGod {
  return tenGod(stemElement(dayMaster), stemPolarity(dayMaster), branchElement(branch), branchPolarity(branch));
}

export interface Pillar {
  stem: Stem;
  branch: Branch;
}

/** 60갑자 인덱스를 간지 한 쌍으로 바꾼다. */
function pillarFromIndex(index: number): Pillar {
  const i = ((index % 60) + 60) % 60;
  return { stem: STEMS[i % 10]!, branch: BRANCHES[i % 12]! };
}

/**
 * 일주.
 *
 * 1900-01-01이 갑술일이라는 기준을 쓴다. 그 날의 율리우스일에 49를 더하고
 * 60으로 나눈 나머지가 갑자를 0으로 하는 인덱스가 된다.
 */
export function dayPillar(year: number, month: number, day: number): Pillar {
  return pillarFromIndex(julianDayNumber(year, month, day) + 49);
}


/**
 * 절기를 기준으로 몇 번째 월에 속하는지 구한다.
 * 반환값 0이 인월이고 11이 축월이다.
 *
 * 절입일은 KASI 24절기 표에서 읽고 표에 없는 해만 태양 황경으로 직접 구한다.
 * 근사표를 쓰던 때는 절기가 해마다 하루씩 움직이는 것을 담지 못해 경계에
 * 태어난 사람이 어긋났다.
 */
export function solarTermIndex(
  month: number,
  day: number,
  year = 2000,
  offset?: number,
  useTable?: boolean,
): number {
  return solarTermIndexAt(year, month, day, offset, useTable);
}

/**
 * 입춘을 지났는지로 사주상의 해를 판정한다.
 *
 * `offset` 은 태어난 곳의 표준시(UTC 기준 분)다. 절기가 든 날짜를 그 시간대로
 * 가른다. `useTable` 은 고치기 전 계산과 견줄 때만 끈다(`solarTerms.ts`).
 */
export function sajuYear(year: number, month: number, day: number, offset?: number, useTable?: boolean): number {
  return sajuYearAt(year, month, day, offset, useTable);
}

/** 사주에서 세는 해의 간지. 서기 4년이 갑자년이다. */
export function yearPillarOf(sajuYearValue: number): Pillar {
  return pillarFromIndex(sajuYearValue - 4);
}

/**
 * 절기 구간 순번(0 이 인월, 11 이 축월)의 월주.
 *
 * 월지는 절기로 정해지고 월간은 년간에서 오호둔으로 끌어낸다.
 */
export function monthPillarOf(yearStem: Stem, termIdx: number): Pillar {
  const branch = BRANCHES[(termIdx + 2) % 12]!;
  // 갑기년은 병인월에서 시작하고, 년간이 하나 갈 때마다 월간이 둘 간다.
  const startStem = (STEMS.indexOf(yearStem) % 5) * 2 + 2;
  const stem = STEMS[(startStem + termIdx) % 10]!;
  return { stem, branch };
}

/** 년주. 절입을 날짜로 가른다. 출생 기둥은 `pillars.ts` 의 `computePillars` 가 센다. */
export function yearPillar(year: number, month: number, day: number, offset?: number, useTable?: boolean): Pillar {
  return yearPillarOf(sajuYear(year, month, day, offset, useTable));
}

/** 월주. 절입을 날짜로 가른다. 출생 기둥은 `pillars.ts` 의 `computePillars` 가 센다. */
export function monthPillar(year: number, month: number, day: number, offset?: number, useTable?: boolean): Pillar {
  const termIdx = solarTermIndex(month, day, year, offset, useTable);
  return monthPillarOf(yearPillar(year, month, day, offset, useTable).stem, termIdx);
}

/** 시지. 자시는 23시에 시작해 다음 날 1시 전까지다. */
export function hourBranch(hour: number): Branch {
  return BRANCHES[Math.floor(((hour + 1) % 24) / 2)]!;
}

/**
 * 시주.
 *
 * 시간은 일간에서 오서둔으로 끌어낸다. 갑기일은 갑자시에서 시작한다.
 */
export function hourPillar(dayStem: Stem, hour: number): Pillar {
  const branch = hourBranch(hour);
  const startStem = (STEMS.indexOf(dayStem) % 5) * 2;
  const stem = STEMS[(startStem + BRANCHES.indexOf(branch)) % 10]!;
  return { stem, branch };
}
