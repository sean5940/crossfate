/**
 * 해·달·날의 간지(ADR-0072 2절 2).
 *
 * 사주의 월주는 절기로 달을 가르지만 여기 월건은 음력 달 번호로 정한다. 60갑자 셈은
 * `saju/ganzhi` 의 것을 그대로 쓴다.
 */

import { BRANCHES, dayPillar, monthPillarOf, STEMS, yearPillarOf, type Pillar } from "../saju/ganzhi";
import type { SolarDate } from "./lunar";

/** `stem` 은 갑 0 ~ 계 9, `branch` 는 자 0 ~ 해 11, `label` 은 「정미」 꼴이다. */
export type Ganji = { stem: number; branch: number; label: string };

function toGanji({ stem, branch }: Pillar): Ganji {
  return { stem: STEMS.indexOf(stem), branch: BRANCHES.indexOf(branch), label: `${stem}${branch}` };
}

/** 음력 해의 간지. 설에 해가 바뀐다. */
export function yearGanji(lunarYear: number): Ganji {
  return toGanji(yearPillarOf(lunarYear));
}

/** 음력 해와 달 번호(1~12)로 정한 월건. 갑·기년 1월이 병인월이다. */
export function monthGanji(lunarYear: number, lunarMonth: number): Ganji {
  return toGanji(monthPillarOf(yearPillarOf(lunarYear).stem, lunarMonth - 1));
}

/** 양력 날짜의 일진. */
export function dayGanji({ year, month, day }: SolarDate): Ganji {
  return toGanji(dayPillar(year, month, day));
}
