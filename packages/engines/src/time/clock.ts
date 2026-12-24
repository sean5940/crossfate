/**
 * 출생 시계를 읽는 한 곳. 출생 순간, 네 기둥을 가르는 시계, 절기와 견줄 날짜를 낸다.
 *
 * 한국에서 고른 도시와 빈 출생지는 입력의 시차를 읽지 않고 한국 시계 이력을 쓴다.
 * 해외 출생지는 입력이 담은 시차로 순간을 정한다. 도시를 고르면 어느 나라든 그 경도의
 * 평균태양시로 기둥을 가른다. 갈래를 받는 함수는 이 파일에만 두고
 * `index.ts` 에서 내보내지 않는다.
 */

import type { Corrections } from "../corrections";
import { standardCivil, standardOffset, type CivilDateTime } from "../julian";
import { DEFAULT_TZ_OFFSET, type BirthInput } from "../types";
import { birthplaceClassOf, birthplaceLongitudeOf } from "./birthplace";
import { koreaClockAt } from "./korea-clock";

/** 경도 1도에 해가 움직이는 시간(분). */
export const PILLAR_CLOCK_MINUTES_PER_DEGREE = 4;

/** 23시대 시주의 천간을 어느 날 일간에서 세는가. 일주는 그날로 두고 시주만 다음 날 자시로 본다. */
export const LATE_ZI_HOUR_STEM: "next_day" | "same_day" = "next_day";

export interface BirthInstant {
  utcMs: number;
  utcOffsetMinutes: number;
  /** 한국 시계 이력으로 읽었는지, 입력이 담은 시차로 읽었는지. */
  basis: "korea_history" | "input_offset";
  dst: boolean;
  gap: boolean;
  overlap: boolean;
}

export interface PillarClock {
  /** `YYYY-MM-DD` */
  date: string;
  /** `HH:MM` */
  time: string;
  /** 분 아래 초. 경도 보정 때문에 소수가 남을 수 있다. */
  seconds: number;
  basis: "mean_solar" | "standard" | "legacy";
  /** 표준시에 더한 경도 보정(분). */
  correctionMinutes: number;
}

const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;
/** 절기 표의 시각이 쓰는 한국 표준시. */
const TERM_OFFSET_MINUTES = 540;

const pad = (value: number) => String(value).padStart(2, "0");

function usesKoreaHistory(input: BirthInput, corrections: Corrections): boolean {
  return corrections.has("clock_history") && birthplaceClassOf(input) !== "foreign";
}

/** 경도의 평균태양시가 UTC 와 다른 분. 날짜 변경선을 넘겨 표준시를 정한 곳(사모아)도 하루가 밀리지 않게 표준시에 가까운 쪽을 고른다. */
function solarOffset(longitude: number, standard: number): number {
  const offset = longitude * PILLAR_CLOCK_MINUTES_PER_DEGREE;
  return offset - Math.round((offset - standard) / DAY_MINUTES) * DAY_MINUTES;
}

function civilAt(localMs: number): CivilDateTime {
  const at = new Date(localMs);
  return {
    year: at.getUTCFullYear(),
    month: at.getUTCMonth() + 1,
    day: at.getUTCDate(),
    hour: at.getUTCHours(),
    minute: at.getUTCMinutes(),
  };
}

/** 출생 시각을 모르면 null 이다. */
export function birthInstantWith(input: BirthInput, corrections: Corrections): BirthInstant | null {
  if (!input.time) return null;
  if (usesKoreaHistory(input, corrections)) {
    const { utcMs, utcOffsetMinutes, dst, gap, overlap } = koreaClockAt(input.date, input.time);
    return { utcMs, utcOffsetMinutes, basis: "korea_history", dst, gap, overlap };
  }
  const utcOffsetMinutes = input.tzOffsetMinutes ?? DEFAULT_TZ_OFFSET;
  return {
    utcMs: Date.parse(`${input.date}T${input.time}:00Z`) - utcOffsetMinutes * MINUTE_MS,
    utcOffsetMinutes,
    basis: "input_offset",
    dst: false,
    gap: false,
    overlap: false,
  };
}

/** 출생 시각을 모르면 null 이다. */
export function pillarClockWith(input: BirthInput, corrections: Corrections): PillarClock | null {
  const instant = birthInstantWith(input, corrections);
  if (instant === null || !input.time) return null;

  const history = usesKoreaHistory(input, corrections);
  const standard = history
    ? koreaClockAt(input.date, input.time).standardOffsetMinutes
    : standardOffset(input);
  const longitude = corrections.has("longitude") ? birthplaceLongitudeOf(input) : null;
  const offset = longitude === null ? standard : solarOffset(longitude, standard);

  const localMs = instant.utcMs + offset * MINUTE_MS;
  const minuteMs = Math.floor(localMs / MINUTE_MS) * MINUTE_MS;
  const { year, month, day, hour, minute } = civilAt(minuteMs);
  return {
    date: `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}`,
    time: `${pad(hour)}:${pad(minute)}`,
    seconds: (localMs - minuteMs) / 1000,
    basis: longitude !== null ? "mean_solar" : history ? "standard" : "legacy",
    correctionMinutes: offset - standard,
  };
}

/**
 * 연주·월주와 대운이 절기와 견주는 출생 날짜와 그 시차(분).
 *
 * 한국 시계 이력을 쓰면 출생 순간을 UTC+9 로 옮긴 시각이다. 해외 출생지와
 * 출생 시각을 모르는 입력은 서머타임만 걷어 낸 표준시다.
 */
export function termClockWith(
  input: BirthInput,
  corrections: Corrections,
): { civil: CivilDateTime; offset: number } {
  const instant = usesKoreaHistory(input, corrections) ? birthInstantWith(input, corrections) : null;
  if (instant === null) return { civil: standardCivil(input), offset: standardOffset(input) };
  return {
    civil: civilAt(instant.utcMs + TERM_OFFSET_MINUTES * MINUTE_MS),
    offset: TERM_OFFSET_MINUTES,
  };
}
