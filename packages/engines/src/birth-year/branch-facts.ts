/**
 * 십이지 하나가 맡는 시각, 음력 달, 방위와 가까운 해다. 시각과 달은 사주 셈이 쓰는 함수에서 거꾸로 읽는다.
 * 방위는 자가 정북이고 시계 방향으로 30도씩이다(한국민족문화대백과사전 「윤도」).
 */

import { monthGanji, yearGanji, type Ganji } from "../calendar/ganji";
import { BRANCHES, hourBranch } from "../saju/ganzhi";

export interface BranchFacts {
  /** 자 0 ~ 해 11 이다. */
  branch: number;
  /** 두 시간의 시작이다. 자시는 23이다. */
  startHour: number;
  endHour: number;
  lunarMonth: number;
  /** 정북에서 시계 방향으로 잰 각도다. */
  degrees: number;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

/** 달의 지지는 해가 달라도 같아 아무 해나 쓴다. */
const ANY_YEAR = 2000;

export const BRANCH_FACTS: readonly BranchFacts[] = BRANCHES.map((name, branch) => {
  const startHour = HOURS.find((hour) => hourBranch(hour) === name && hourBranch((hour + 23) % 24) !== name);
  const lunarMonth = MONTHS.find((month) => monthGanji(ANY_YEAR, month).branch === branch);
  if (startHour === undefined || lunarMonth === undefined) throw new Error(`${name} 의 시각이나 달을 찾지 못했다`);
  return { branch, startHour, endHour: (startHour + 2) % 24, lunarMonth, degrees: branch * 30 };
});

/** 그 띠의 해 가운데 `around` 에 가장 가까운 셋이다. 똑같이 멀면 지난 해를 고른다. 이른 해부터 낸다. */
export function nearestSignYears(branch: number, around: number): readonly number[] {
  return Array.from({ length: 49 }, (_, index) => around - 24 + index)
    .filter((year) => yearGanji(year).branch === branch)
    .sort((a, b) => Math.abs(a - around) - Math.abs(b - around) || a - b)
    .slice(0, 3)
    .sort((a, b) => a - b);
}

export interface SixtyEntry {
  /** 갑자가 1, 계해가 60 이다. */
  order: number;
  ganji: Ganji;
  years: readonly [number, number];
}

/** 육십갑자 예순 칸이다. 칸마다 `firstYear` 부터 이어지는 120년 가운데 그 간지의 두 해를 담는다. */
export function sixtyGanji(firstYear: number): readonly SixtyEntry[] {
  const { stem, branch } = yearGanji(firstYear);
  if (stem !== 0 || branch !== 0) throw new RangeError(`${firstYear}년은 갑자년이 아니다`);
  return Array.from({ length: 60 }, (_, index) => ({
    order: index + 1,
    ganji: yearGanji(firstYear + index),
    years: [firstYear + index, firstYear + index + 60] as const,
  }));
}
