/** 오늘의 일진 화면이 오늘 말고 고를 수 있는 날이다. */
import type { DateKey } from "@crossfate/engines/date-tools";

/**
 * 끝은 2027년이다. 엔진의 절기 표가 한국천문연구원에서 받은 값을 2027년까지 담고, 음력과 일진을
 * 날마다 견준 시험 자료도 2027년에서 끝난다. 그 뒤는 계산은 되지만 견준 적이 없다.
 * 처음은 1950년이다. 견준 표본 가운데 가장 이른 해이고, 절기 표(1920년부터)와 음력 달 표(1940년부터)가 모두 덮는다.
 */
export const ILJIN_DAY_RANGE: { readonly min: DateKey; readonly max: DateKey } = { min: "1950-01-01", max: "2027-12-31" };

/** 달력에 있는 날이고 범위 안인가. 날짜 칸은 치는 도중의 값과 빈 값도 낸다. */
export function isPickableDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) return false;
  return value >= ILJIN_DAY_RANGE.min && value <= ILJIN_DAY_RANGE.max;
}

export function shiftDay(day: DateKey, step: 1 | -1): DateKey {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + step);
  return date.toISOString().slice(0, 10);
}
