/**
 * 대운 계산.
 *
 * 열 살 남짓한 구간마다 바뀌는 운의 흐름이다. 사주에서 시기를 볼 때 가장
 * 크게 쓰는 도구인데, 진행 방향이 성별로 갈려서 성별을 받지 못하면 계산할
 * 수 없다.
 *
 * 절입일은 근사표를 쓰므로 시작 나이가 한 살 어긋날 수 있다. 경계에 걸린
 * 사람에게는 그만큼 오차가 있다.
 */

import { julianDayNumber } from "../julian";
import type { Gender } from "../types";
import {
  BRANCHES,
  STEMS,
  TERM_START,
  monthPillar,
  solarTermIndex,
  stemPolarity,
  yearPillar,
  type Pillar,
  type Stem,
} from "./ganzhi";

/**
 * 대운의 진행 방향.
 *
 * 양의 해에 난 남자와 음의 해에 난 여자는 순행, 그 반대는 역행이다.
 */
export function luckDirection(yearStem: Stem, gender: Gender): 1 | -1 {
  const yangYear = stemPolarity(yearStem) === "양";
  const male = gender === "male";
  return yangYear === male ? 1 : -1;
}

/** 절기 인덱스가 가리키는 절입일의 율리우스일. */
function termJdn(year: number, termIdx: number): number {
  const t = TERM_START[((termIdx % 12) + 12) % 12]!;
  // 축월의 소한은 해가 바뀐 1월에 든다.
  const y = t.month === 1 ? year + 1 : year;
  return julianDayNumber(y, t.month, t.day);
}

/**
 * 대운이 시작되는 나이.
 *
 * 순행이면 다음 절입일까지, 역행이면 앞선 절입일까지의 날수를 센 뒤 셋으로
 * 나눈다. 사흘을 한 해로 치는 오랜 셈법이다.
 */
export function luckStartAge(
  year: number,
  month: number,
  day: number,
  direction: 1 | -1,
): number {
  const birth = julianDayNumber(year, month, day);
  const termIdx = solarTermIndex(month, day);

  // 1월생은 앞선 절기가 지난해에 든다.
  const baseYear = month === 1 ? year - 1 : year;

  const days =
    direction === 1
      ? termJdn(baseYear, termIdx + 1) - birth
      : birth - termJdn(baseYear, termIdx);

  return Math.max(1, Math.round(Math.abs(days) / 3));
}

export interface LuckPeriod {
  /** 이 대운이 시작되는 나이. */
  fromAge: number;
  /** 이 대운이 끝나는 나이. */
  toAge: number;
  pillar: Pillar;
}

/** 월주에서 방향대로 짚어 나가며 대운을 만든다. */
export function luckPeriods(
  year: number,
  month: number,
  day: number,
  gender: Gender,
  count = 8,
): LuckPeriod[] {
  const mp = monthPillar(year, month, day);
  const direction = luckDirection(yearPillar(year, month, day).stem, gender);
  const startAge = luckStartAge(year, month, day, direction);

  const stemIdx = STEMS.indexOf(mp.stem);
  const branchIdx = BRANCHES.indexOf(mp.branch);

  return Array.from({ length: count }, (_, i) => {
    const step = direction * (i + 1);
    return {
      fromAge: startAge + i * 10,
      toAge: startAge + i * 10 + 9,
      pillar: {
        stem: STEMS[(((stemIdx + step) % 10) + 10) % 10]!,
        branch: BRANCHES[(((branchIdx + step) % 12) + 12) % 12]!,
      },
    };
  });
}

/** 주어진 나이가 속한 대운을 찾는다. 붙어 있는 값은 그대로 넘긴다. */
export function currentLuck<T extends LuckPeriod>(
  periods: T[],
  age: number,
): T | null {
  return periods.find((p) => age >= p.fromAge && age <= p.toAge) ?? null;
}
