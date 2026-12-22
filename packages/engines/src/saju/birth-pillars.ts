/**
 * 출생 기둥 넷을 세는 한 곳.
 *
 * 일주와 시주는 기둥 시계(`time/clock.ts`)로, 연주와 월주는 출생 순간과 절입
 * 시각을 견줘 정한다. 갈래를 받는 함수라 `index.ts` 에서 내보내지 않는다.
 * 밖에서는 `pillars.ts` 의 공개 함수를 부른다.
 */

import type { Corrections } from "../corrections";
import { parseBirth } from "../julian";
import { JIE_TERM_ORDER, hasTableYear, jieEntry, type SolarTermBasis } from "../solarTerms";
import { birthplaceClassOf } from "../time/birthplace";
import { LATE_ZI_HOUR_STEM, pillarClockWith, termClockWith } from "../time/clock";
import type { BirthInput } from "../types";
import {
  dayPillar,
  hourPillar,
  monthPillar,
  monthPillarOf,
  yearPillar,
  yearPillarOf,
  type Pillar,
} from "./ganzhi";

/**
 * 자시(23:00~00:59)에 날이 바뀌는 때.
 * `day_changes_at_23` 은 23시에 바뀌는 조자시 꼴이고 `day_changes_at_00` 은 자정에 바뀌는 야자시 꼴이다.
 */
export type ZiHourRule = "day_changes_at_23" | "day_changes_at_00";

/**
 * 일주는 기둥 시계 00:00 에 바뀐다. 23시대 출생의 일주는 그날이고 시주의 천간만
 * `LATE_ZI_HOUR_STEM` 이 정한 날의 일간에서 센다.
 */
export const ZI_HOUR_RULE: ZiHourRule = "day_changes_at_00";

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

/** 그날에서 `shift` 일 지난 날의 일진. */
function dayPillarAt(date: string, shift: number): Pillar {
  const at = new Date(Date.parse(`${date}T00:00:00Z`) + shift * 1440 * MINUTE_MS);
  return dayPillar(at.getUTCFullYear(), at.getUTCMonth() + 1, at.getUTCDate());
}

function dayAndHour(input: BirthInput, corrections: Corrections): { day: Pillar; hour: Pillar | null } {
  const clock = pillarClockWith(input, corrections);
  if (clock === null) {
    const { year, month, day } = parseBirth(input);
    return { day: dayPillar(year, month, day), hour: null };
  }

  const clockHour = Number(clock.time.slice(0, 2));
  const late = clockHour === 23;
  const day = dayPillarAt(clock.date, late && ZI_HOUR_RULE === "day_changes_at_23" ? 1 : 0);
  // 해외 출생지는 23시대에도 그날 일간으로 자시를 세운다.
  const nextDayStem =
    late &&
    ZI_HOUR_RULE === "day_changes_at_00" &&
    LATE_ZI_HOUR_STEM === "next_day" &&
    corrections.has("late_zi_rule") &&
    birthplaceClassOf(input) !== "foreign";
  const stem = nextDayStem ? dayPillarAt(clock.date, 1).stem : day.stem;
  return { day, hour: hourPillar(stem, clockHour) };
}

/** 출생 시각이 절입 시각과 같은 분이면 바뀐 뒤로 본다. 비교는 순간끼리 한다. */
export function sajuBirthPillarsWith(input: BirthInput, corrections: Corrections): SajuBirthPillars {
  const { day, hour } = dayAndHour(input, corrections);
  const { civil, offset } = termClockWith(input, corrections);

  // 입춘 전이면 앞 해의 절을 보므로 그 해와 앞 해가 모두 표에 있어야 한다.
  if (!input.time || !hasTableYear(civil.year) || !hasTableYear(civil.year - 1)) {
    // 출생 시각이 없거나 표에 그 해가 없으면 날짜 단위로 센다.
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
