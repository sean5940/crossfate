/**
 * 율리우스일 계산.
 *
 * 사주의 간지 순환과 서양 점성술의 천체 위치가 모두 여기서 출발한다.
 * `Date` 객체의 지역 시간대에 기대지 않으려고 직접 계산한다. 서버가
 * 어느 시간대에 있든 같은 입력이면 같은 값이 나와야 한다.
 */

import {
  DEFAULT_HOUR,
  DEFAULT_MINUTE,
  DEFAULT_TZ_OFFSET,
  type BirthInput,
} from "./types.js";

export interface CivilDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/** `YYYY-MM-DD` 와 `HH:mm` 을 숫자로 쪼갠다. */
export function parseBirth(input: BirthInput): CivilDateTime {
  const [y, m, d] = input.date.split("-").map(Number);
  let hour = DEFAULT_HOUR;
  let minute = DEFAULT_MINUTE;

  if (input.time) {
    const [hh, mm] = input.time.split(":").map(Number);
    if (Number.isFinite(hh)) hour = hh;
    if (Number.isFinite(mm)) minute = mm;
  }

  return {
    year: y ?? 2000,
    month: m ?? 1,
    day: d ?? 1,
    hour,
    minute,
  };
}

/**
 * 그레고리력 날짜의 율리우스일 번호(정오 기준 정수).
 *
 * Fliegel-Van Flandern 알고리즘. 1583년 이후 그레고리력에서만 쓴다.
 */
export function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * 출생 시각을 UTC 기준 율리우스일(소수 포함)로 바꾼다.
 *
 * 천체 위치 계산은 UTC를 요구하므로 출생지 시차를 먼저 뺀다.
 */
export function julianDayUtc(input: BirthInput): number {
  const civil = parseBirth(input);
  const tz = input.tzOffsetMinutes ?? DEFAULT_TZ_OFFSET;

  const jdn = julianDayNumber(civil.year, civil.month, civil.day);
  const dayFraction = (civil.hour * 60 + civil.minute - tz) / 1440;

  // JDN은 정오 기준이므로 자정 기준으로 0.5를 뺀다.
  return jdn - 0.5 + dayFraction;
}

/** J2000.0(2000-01-01 12:00 UTC)으로부터 경과한 일수. */
export function daysSinceJ2000(jd: number): number {
  return jd - 2451545.0;
}

/** 각도를 0 이상 360 미만으로 정규화한다. */
export function normalizeDegrees(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export const DEG = Math.PI / 180;
