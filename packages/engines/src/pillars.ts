/**
 * 사주 기둥과 자시 규칙.
 *
 * 출생 기둥 넷은 `saju/birth-pillars.ts` 한 곳에서 센다. 성격 판정이 읽는
 * `computeSajuBirth`(그래서 `computeAxes`)와 개인 운세 판정이 읽는 일간이 모두
 * 이 값을 쓴다. `computePillars` 는 같은 값을 간지 글자로 낸다.
 *
 * 일주와 시주는 기둥 시계(`pillarClock`)로 가른다. 날은 기둥 시계 자정에 바뀌고
 * 23시대 시주는 다음 날 자시로 센다. 해외 출생지는 23시대에도 그날 일간을 쓴다.
 *
 * 연주는 입춘 절입 시각에서, 월주는 그달 절의 절입 시각에서 바뀐다. 시각은
 * KASI 24절기 표(`solar-term-table.generated.ts`)에서 읽는다. 출생 시각이 없으면
 * 표의 절입 날짜로 가르고, 표에 그 해가 없으면 직접 계산한 날짜로 가른다.
 */

import { ALL_CORRECTIONS } from "./corrections";
import { sajuBirthPillarsWith, type PillarBasis, type SajuBirthPillars } from "./saju/birth-pillars";
import type { Pillar } from "./saju/ganzhi";
import type { BirthInput } from "./types";

export {
  ZI_HOUR_RULE,
  type PillarBasis,
  type SajuBirthPillars,
  type ZiHourRule,
} from "./saju/birth-pillars";

/** 간지 표기는 지금 엔진 그대로(예 `갑자`)다. 출생 시각이 없으면 `hour` 가 null 이다. */
export interface SajuPillars {
  year: string;
  month: string;
  day: string;
  hour: string | null;
}

/** 출생 기둥 넷. */
export function sajuBirthPillars(input: BirthInput): SajuBirthPillars {
  return sajuBirthPillarsWith(input, ALL_CORRECTIONS);
}

function pillarText(pillar: Pillar): string {
  return `${pillar.stem}${pillar.branch}`;
}

/** 출생 기둥 넷을 간지 글자로 낸다. 성격 판정과 개인 운세 판정이 같은 값을 읽는다. */
export function computePillars(input: BirthInput): SajuPillars {
  const pillars = sajuBirthPillars(input);
  return {
    year: pillarText(pillars.year),
    month: pillarText(pillars.month),
    day: pillarText(pillars.day),
    hour: pillars.hour === null ? null : pillarText(pillars.hour),
  };
}

/** 연주·월주가 표 시각으로 갈렸는지(`kasi`) 날짜 단위 계산으로 갈렸는지(`computed`). */
export function pillarBasisOf(input: BirthInput): PillarBasis {
  return sajuBirthPillars(input).basis;
}
