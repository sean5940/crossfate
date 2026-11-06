/**
 * 시기 축(E2·E3)이 읽는 지표. 기준 시각을 읽지 않는 순수 함수만 둔다.
 *
 * 출생 입력에서 곧바로 만드는 길(`computeTimingIndicators`)과 이미 계산한 체계 읽기에서 만드는 길
 * (`timingIndicatorsFromReadings`)이 같은 함수를 거친다. 그래서 `crossRead(readings)` 가 출생 입력 없이도
 * 같은 값을 얻는다.
 */

import {
  COMPUTE_ALL_REFERENCE_NOW_ISO,
  computeNumerology,
  computeSaju,
  lifeCycleNumbers,
  type AllReadings,
  type BirthInput,
  type TenGod,
} from "@crossfate/engines";

export type LuckStartBand = "early" | "mid" | "late";
export type LuckDirection = "forward" | "backward";

export const LUCK_START_BAND_AGE: Readonly<Record<LuckStartBand, number>> = {
  early: 2,
  mid: 5,
  late: 8,
};

export const LUCK_PILLAR_COUNT = 8;

/** 대운 시작 나이 0~3 은 이른 쪽, 4~6 은 중간, 7 이상은 늦은 쪽이다. */
export function luckStartBandOf(luckStartAge: number): LuckStartBand {
  if (luckStartAge < 4) return "early";
  if (luckStartAge < 7) return "mid";
  return "late";
}

export interface SajuTimingIndicators {
  luckStartAge: number;
  luckStartBand: LuckStartBand;
  luckDirection: LuckDirection;
  pillarScores: readonly number[];
  goodLuckIndex: number;
  goodLuckCount: number;
}

export type LifeCycles = readonly [number, number, number];

export interface TimingIndicators {
  saju: SajuTimingIndicators | null;
  lifeCycles: LifeCycles;
  peakCycle: 0 | 1 | 2;
}

/** 생월·생일·생년을 한 자리로 줄인 생애 주기 수. `birthDate` 는 `YYYY-MM-DD` 다. */
export function lifeCyclesOf(birthDate: string): LifeCycles {
  const [year, month, day] = birthDate.split("-").map(Number);
  return lifeCycleNumbers(year ?? 2000, month ?? 1, day ?? 1);
}

const RISING_GODS: readonly TenGod[] = ["정재", "편재", "식신", "상관", "비견"];
const HOLDING_GODS: readonly TenGod[] = ["정인", "편인", "정관"];

/** 대운 기둥 하나의 점수. 오르는 십신은 +2, 지키는 십신은 -2, 그 밖은 0 이다. */
export function luckPillarScore(tenGod: TenGod): number {
  if (RISING_GODS.includes(tenGod)) return 2;
  if (HOLDING_GODS.includes(tenGod)) return -2;
  return 0;
}

/** 가장 큰 값의 순번이다. 같은 값이 여럿이면 앞 순번이다. */
function firstMaxIndex(values: readonly number[]): number {
  let best = 0;
  values.forEach((value, index) => {
    const current = values[best];
    if (current !== undefined && value > current) best = index;
  });
  return best;
}

/** 체계 읽기에서 시기 지표를 만든다. 사주 읽기에 대운이 없으면(성별 없음) `saju` 는 null 이다. */
export function timingIndicatorsFromReadings(
  readings: Pick<AllReadings, "saju" | "numerology">,
): TimingIndicators {
  const { luck, luckDirection } = readings.saju.raw;
  const lifeCycles: LifeCycles = readings.numerology.raw.lifeCycles;
  const peakCycle = firstMaxIndex(lifeCycles) as 0 | 1 | 2;

  if (luck === null || luckDirection === null) return { saju: null, lifeCycles, peakCycle };

  const luckStartAge = luck[0]?.fromAge ?? 0;
  const pillarScores = luck.slice(0, LUCK_PILLAR_COUNT).map((period) => luckPillarScore(period.tenGod));
  return {
    saju: {
      luckStartAge,
      luckStartBand: luckStartBandOf(luckStartAge),
      luckDirection,
      pillarScores,
      goodLuckIndex: firstMaxIndex(pillarScores),
      goodLuckCount: pillarScores.filter((score) => score > 0).length,
    },
    lifeCycles,
    peakCycle,
  };
}

export function computeTimingIndicators(input: BirthInput): TimingIndicators {
  // 사주·수비학 읽기의 시기 지표 칸은 기준 시각을 읽지 않는다. 엔진이 요구하는 인자라 기본 기준 시각을 넘긴다.
  const now = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO);
  return timingIndicatorsFromReadings({
    saju: computeSaju(input, now),
    numerology: computeNumerology(input, now),
  });
}
