/**
 * 대운 계산.
 *
 * 열 살 남짓한 구간마다 바뀌는 운의 흐름이다. 사주에서 시기를 볼 때 가장
 * 크게 쓰는 도구인데, 진행 방향이 성별로 갈려서 성별을 받지 못하면 계산할
 * 수 없다.
 *
 * 절입일은 KASI 24절기 표에서 읽고 표에 없는 해만 태양 황경으로 직접 구한다.
 * 처음에는 근사표를 썼는데 절기가 해마다 하루씩 움직여서 경계에 태어난 사람은
 * 시작 나이가 밀렸다.
 */

import { daysToTerm } from "../solarTerms";
import type { Gender } from "../types";
import {
  BRANCHES,
  STEMS,
  stemPolarity,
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

/**
 * 대운이 시작되는 나이.
 *
 * 순행이면 다음 절입일까지, 역행이면 앞선 절입일까지의 날수를 센 뒤 셋으로
 * 나눈다. 사흘을 한 해로 치는 오랜 셈법이다.
 *
 * 절입일은 그 해의 것을 쓴다(`daysToTerm`). 근사표를 쓰면 절기가 해마다 하루씩
 * 움직이는 것을 담지 못해 시작 나이가 한 살 밀린다.
 */
export function luckStartAge(
  year: number,
  month: number,
  day: number,
  direction: 1 | -1,
  offset?: number,
  useTable?: boolean,
): number {
  const days = daysToTerm(year, month, day, direction, offset, useTable);
  return Math.max(1, Math.round(Math.abs(days) / 3));
}

export interface LuckPeriod {
  /** 이 대운이 시작되는 나이. */
  fromAge: number;
  /** 이 대운이 끝나는 나이. */
  toAge: number;
  pillar: Pillar;
}

/**
 * 월주에서 방향대로 짚어 나가며 대운을 만든다.
 *
 * 연주·월주는 `computePillars` 와 같은 출생 기둥(`sajuBirthPillars`)을 받는다.
 * `offset` 은 태어난 곳의 표준시(UTC 기준 분)다. 시작 나이의 절기 날수를 그
 * 시간대 날짜로 센다.
 */
export function luckPeriods(
  year: number,
  month: number,
  day: number,
  gender: Gender,
  pillars: { year: Pillar; month: Pillar },
  count = 8,
  offset?: number,
  useTable?: boolean,
): LuckPeriod[] {
  const mp = pillars.month;
  const direction = luckDirection(pillars.year.stem, gender);
  const startAge = luckStartAge(year, month, day, direction, offset, useTable);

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
