/**
 * 사주 기둥과 자시 규칙.
 *
 * `ZI_HOUR_RULE` 은 지금 엔진이 실제로 하는 동작의 이름이다. 이 증분은 동작을
 * 바꾸지 않는다. 기둥을 지금 실제로 세는 곳은 `saju/index.ts` 의 `computeSajuBirth`
 * 이다. `computePillars`·`pillarBasisOf` 는 TASK-1 이 거기에 잇는 스텁이다.
 */

import type { SolarTermBasis } from "./solarTerms";
import type { BirthInput } from "./types";

/**
 * 자시(23:00~00:59)에 날이 바뀌는 때.
 * `day_changes_at_23` 은 23시에 바뀌는 조자시 꼴이고 `day_changes_at_00` 은 자정에 바뀌는 야자시 꼴이다.
 */
export type ZiHourRule = "day_changes_at_23" | "day_changes_at_00";

/**
 * 지금 동작. 일주는 날짜만 받아 세므로(`saju/ganzhi.ts` 의 `dayPillar`) 23시대 출생도
 * 그날의 일주다. 시주는 그날 일간으로 자시를 세운다.
 */
export const ZI_HOUR_RULE: ZiHourRule = "day_changes_at_00";

/** 간지 표기는 지금 엔진 그대로(예 `갑자`)다. 출생 시각이 없으면 `hour` 가 null 이다. */
export interface SajuPillars {
  year: string;
  month: string;
  day: string;
  hour: string | null;
}

/** 연주·월주가 절입 시각을 표에서 읽었는지(`kasi`) 지금 계산했는지(`computed`). */
export interface PillarBasis {
  year: SolarTermBasis;
  month: SolarTermBasis;
}

/** 스텁이다. 빈 기둥을 낸다. 실제 값은 `computeSajuBirth` 가 낸다. */
export function computePillars(_input: BirthInput): SajuPillars {
  return { year: "", month: "", day: "", hour: null };
}

/** 스텁이다. 표를 읽지 않으므로 늘 `computed` 다. */
export function pillarBasisOf(_input: BirthInput): PillarBasis {
  return { year: "computed", month: "computed" };
}
