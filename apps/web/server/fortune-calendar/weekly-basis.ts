/**
 * 그 주의 날 기운 계산이다 (ADR-0005 6절 `weekly-basis.ts`).
 * 일곱 날마다 일진과 두 사람의 십신 무리를 내고 주된 무리·좋은 날·개인 주 수를 모은다.
 * Source 배치 확인(impl 문서 N절 행 1): 일진은 `calendar-math.ts` 의 `dayPillar` 가 내고 그 식은 기존 사주 일주 식과 같다.
 * `person-source` 는 타입으로만 가져온다. 값으로 가져오면 서버 전용 모듈이 인수 테스트에 로드된다.
 */

import { dayPillar, groupIndex, personalWeekNumber, tenGodGroup, TEN_GOD_GROUP_ORDER } from "./calendar-math";
import type { Pillar, TenGodGroup } from "./calendar-math";
import { weekDays } from "./kst-period";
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

/** 좋은 날을 고를 때 쓰는 무리별 점수다 */
const GROUP_SCORE: Record<TenGodGroup, number> = { resource: 2, peer: 1, output: 1, wealth: 0, officer: -1 };

/** 일곱 날 중 가장 많이 나온 무리다. 같으면 `TEN_GOD_GROUP_ORDER` 에서 앞선 무리다 */
function dominantGroup(groups: readonly TenGodGroup[]): TenGodGroup {
  const counts = new Array<number>(TEN_GOD_GROUP_ORDER.length).fill(0);
  for (const group of groups) counts[groupIndex(group)] = (counts[groupIndex(group)] ?? 0) + 1;
  let best = 0;
  counts.forEach((count, index) => {
    if (count > (counts[best] ?? 0)) best = index;
  });
  return TEN_GOD_GROUP_ORDER[best] ?? "resource";
}

export function computeWeeklyBasis(pair: FortunePair, week: WeekKey): WeeklyBasis {
  const days: DayEnergy[] = weekDays(week).map((date) => {
    const pillar = dayPillar(date);
    return {
      date,
      pillar,
      relationA: tenGodGroup(pair.a.dayMaster, pillar.stem),
      relationB: tenGodGroup(pair.b.dayMaster, pillar.stem),
    };
  });

  let bestDay: DateKey = days[0]?.date ?? "";
  let bestScore = -Infinity;
  for (const day of days) {
    const score = GROUP_SCORE[day.relationA] + GROUP_SCORE[day.relationB];
    if (score > bestScore) {
      bestScore = score;
      bestDay = day.date;
    }
  }

  return {
    week,
    days,
    personalWeekA: personalWeekNumber(pair.a.birth, week),
    personalWeekB: personalWeekNumber(pair.b.birth, week),
    dominantA: dominantGroup(days.map((day) => day.relationA)),
    dominantB: dominantGroup(days.map((day) => day.relationB)),
    bestDay,
  };
}
