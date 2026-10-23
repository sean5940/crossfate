/**
 * 그 주의 날 기운 계산의 스텁이다 (ADR-0005 6절 `weekly-basis.ts`). TASK-2 가 채운다.
 *
 * 스텁은 반환 타입의 기본값만 돌려주고 throw 하지 않는다.
 * Source 배치 확인(impl 문서 N절 행 1): 일진은 `calendar-math.ts` 의 `dayPillar` 가 내고, 그 식은 기존 사주 일주 식과 같다.
 */

import type { Pillar, TenGodGroup } from "./calendar-math";
import type { DateKey, WeekKey } from "./kst-period";
import type { FortunePair } from "./person-source";

export interface DayEnergy {
  date: DateKey;
  pillar: Pillar;
  relationA: TenGodGroup;
  relationB: TenGodGroup;
}

/** `days` 는 일곱이고 월요일부터다. */
export interface WeeklyBasis {
  week: WeekKey;
  days: readonly DayEnergy[];
  personalWeekA: number;
  personalWeekB: number;
  dominantA: TenGodGroup;
  dominantB: TenGodGroup;
  bestDay: DateKey;
}

export function computeWeeklyBasis(_pair: FortunePair, week: WeekKey): WeeklyBasis {
  return {
    week,
    days: [],
    personalWeekA: 0,
    personalWeekB: 0,
    dominantA: "resource",
    dominantB: "resource",
    bestDay: "",
  };
}
