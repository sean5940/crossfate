/**
 * 해·달·날의 간지(ADR-0072 2절 2).
 *
 * 사주의 월주는 절기로 달을 가르지만 여기 월건은 음력 달 번호로 정한다.
 *
 * 지금은 세 함수가 모두 빈 간지를 돌려준다.
 */

import type { SolarDate } from "./lunar";

/** `stem` 은 갑 0 ~ 계 9, `branch` 는 자 0 ~ 해 11, `label` 은 「정미」 꼴이다. */
export type Ganji = { stem: number; branch: number; label: string };

/** 음력 해의 간지. 설에 해가 바뀐다. */
export function yearGanji(_lunarYear: number): Ganji {
  return { stem: 0, branch: 0, label: "" };
}

/** 음력 해와 달 번호로 정한 월건. */
export function monthGanji(_lunarYear: number, _lunarMonth: number): Ganji {
  return { stem: 0, branch: 0, label: "" };
}

/** 양력 날짜의 일진. */
export function dayGanji(_date: SolarDate): Ganji {
  return { stem: 0, branch: 0, label: "" };
}
