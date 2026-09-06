/**
 * 간지 계산.
 *
 * 년주는 입춘, 월주는 절기를 경계로 삼는다. 절기 시각을 정밀하게 구하려면
 * 천체력이 필요하므로 여기서는 통용되는 절입일 근사표를 쓴다. 경계일에
 * 태어난 사람은 하루 차이로 결과가 달라질 수 있고, 이 한계는 화면에서
 * 밝힌다.
 */

import { julianDayNumber } from "../julian";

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

/** 지지도 짝수 인덱스가 양이다. */
export function branchPolarity(branch: Branch): Polarity {
  return BRANCHES.indexOf(branch) % 2 === 0 ? "양" : "음";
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

/** 각 월지가 시작되는 근사 절입일. 인덱스 0이 인월(입춘)이다. */
export const TERM_START: Array<{ month: number; day: number }> = [
  { month: 2, day: 4 },   // 인월 입춘
  { month: 3, day: 6 },   // 묘월 경칩
  { month: 4, day: 5 },   // 진월 청명
  { month: 5, day: 6 },   // 사월 입하
  { month: 6, day: 6 },   // 오월 망종
  { month: 7, day: 7 },   // 미월 소서
  { month: 8, day: 8 },   // 신월 입추
  { month: 9, day: 8 },   // 유월 백로
  { month: 10, day: 8 },  // 술월 한로
  { month: 11, day: 7 },  // 해월 입동
  { month: 12, day: 7 },  // 자월 대설
  { month: 1, day: 6 },   // 축월 소한
];

/**
 * 절기를 기준으로 몇 번째 월에 속하는지 구한다.
 * 반환값 0이 인월이고 11이 축월이다.
 */
export function solarTermIndex(month: number, day: number): number {
  // 1월은 소한(축월) 아니면 전해 대설(자월)에 속한다.
  if (month === 1) return day >= TERM_START[11]!.day ? 11 : 10;

  const idx = TERM_START.findIndex(
    (t) => t.month === month && t.month !== 1,
  );
  if (idx < 0) return 10;

  // 절입일 전이면 앞 달의 지지를 쓴다.
  return day >= TERM_START[idx]!.day ? idx : (idx + 11) % 12;
}

/** 입춘을 지났는지로 사주상의 해를 판정한다. */
export function sajuYear(year: number, month: number, day: number): number {
  if (month > 2) return year;
  if (month === 2 && day >= TERM_START[0]!.day) return year;
  return year - 1;
}

/** 년주. 서기 4년이 갑자년이다. */
export function yearPillar(year: number, month: number, day: number): Pillar {
  return pillarFromIndex(sajuYear(year, month, day) - 4);
}

/**
 * 월주.
 *
 * 월지는 절기로 정해지고, 월간은 년간에서 오호둔으로 끌어낸다.
 */
export function monthPillar(year: number, month: number, day: number): Pillar {
  const termIdx = solarTermIndex(month, day);
  const branch = BRANCHES[(termIdx + 2) % 12]!;

  const yStem = yearPillar(year, month, day).stem;
  // 갑기년은 병인월에서 시작하고, 년간이 하나 갈 때마다 월간이 둘 간다.
  const startStem = (STEMS.indexOf(yStem) % 5) * 2 + 2;
  const stem = STEMS[(startStem + termIdx) % 10]!;

  return { stem, branch };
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
