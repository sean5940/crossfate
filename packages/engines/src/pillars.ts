/**
 * 사주 기둥과 자시 규칙.
 *
 * 출생 기둥 넷은 여기 `sajuBirthPillars` 한 곳에서 센다. 성격 판정이 읽는
 * `computeSajuBirth`(그래서 `computeAxes`)와 개인 운세 판정이 읽는 일간이 모두
 * 이 값을 쓴다. `computePillars` 는 같은 값을 간지 글자로 낸다.
 *
 * 연주는 입춘 절입 시각에서, 월주는 그달 절의 절입 시각에서 바뀐다. 시각은
 * KASI 24절기 표(`solar-term-table.generated.ts`)에서 읽고 출생 시각이 절입
 * 시각과 같은 분이면 바뀐 뒤로 본다. 출생 시각이 없거나 표에 그 해가 없으면
 * 지금까지 쓰던 날짜 단위 계산을 그대로 쓴다.
 *
 * `ZI_HOUR_RULE` 은 지금 엔진이 실제로 하는 동작의 이름이다. 이 증분은 일주·
 * 시주 동작을 바꾸지 않는다.
 */

import { standardCivil, standardOffset } from "./julian";
import {
  dayPillar,
  hourPillar,
  monthPillar,
  monthPillarOf,
  yearPillar,
  yearPillarOf,
  type Pillar,
} from "./saju/ganzhi";
import { JIE_TERM_ORDER, hasTableYear, jieEntry, type SolarTermBasis } from "./solarTerms";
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

/** 출생 기둥 넷과 연주·월주 경계의 출처. */
export interface SajuBirthPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  basis: PillarBasis;
}

const MINUTE_MS = 60_000;

/** `ZI_HOUR_RULE` 대로 일주를 셀 날짜. 지금 규칙(자정에 바뀜)은 출생 날짜 그대로다. */
function dayOfPillar(
  civil: { year: number; month: number; day: number; hour: number },
  rule: ZiHourRule = ZI_HOUR_RULE,
): {
  year: number;
  month: number;
  day: number;
} {
  if (rule === "day_changes_at_23" && civil.hour === 23) {
    const next = new Date(Date.UTC(civil.year, civil.month - 1, civil.day + 1));
    return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() };
  }
  return { year: civil.year, month: civil.month, day: civil.day };
}

/**
 * 출생 기둥 넷.
 *
 * 비교는 순간끼리 한다. 출생 시각은 서머타임을 걷은 표준시(`standardCivil`·
 * `standardOffset`)이고 표 시각은 한국 표준시(UTC+9)다. 한국 표준시로 태어난
 * 사람은 시계 시각을 표 시각과 그대로 견주는 것과 같다.
 */
export function sajuBirthPillars(input: BirthInput): SajuBirthPillars {
  const civil = standardCivil(input);
  const offset = standardOffset(input);
  const dayDate = dayOfPillar(civil);
  const day = dayPillar(dayDate.year, dayDate.month, dayDate.day);
  const hour = input.time ? hourPillar(day.stem, civil.hour) : null;

  // 입춘 전이면 앞 해의 절을 보므로 그 해와 앞 해가 모두 표에 있어야 한다.
  if (!input.time || !hasTableYear(civil.year) || !hasTableYear(civil.year - 1)) {
    // 출생 시각이 없거나 표에 그 해가 없으면 지금까지의 날짜 단위 계산 그대로다.
    return {
      year: yearPillar(civil.year, civil.month, civil.day, offset),
      month: monthPillar(civil.year, civil.month, civil.day, offset),
      day,
      hour,
      basis: { year: "computed", month: "computed" },
    };
  }

  const birthMs =
    Date.UTC(civil.year, civil.month - 1, civil.day, civil.hour, civil.minute) - offset * MINUTE_MS;
  const sajuYear = birthMs >= jieEntry(civil.year, "ipchun").at.getTime() ? civil.year : civil.year - 1;

  // 그 사주 해의 열두 절 가운데 출생 순간 이전(같은 분 포함)에 든 마지막 절이 그달이다.
  let termIdx = 0;
  for (let i = JIE_TERM_ORDER.length - 1; i >= 0; i -= 1) {
    if (birthMs >= jieEntry(sajuYear, JIE_TERM_ORDER[i]!).at.getTime()) {
      termIdx = i;
      break;
    }
  }

  const year = yearPillarOf(sajuYear);
  return {
    year,
    month: monthPillarOf(year.stem, termIdx),
    day,
    hour,
    basis: { year: "kasi", month: "kasi" },
  };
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
