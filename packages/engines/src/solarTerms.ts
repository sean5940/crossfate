/**
 * 절기 계산.
 *
 * 사주는 해와 달이 바뀌는 자리를 절기로 가른다. 처음에는 흔히 쓰는 근사
 * 날짜표를 썼는데, 절기는 해마다 하루씩 움직여서 경계에 태어난 사람은
 * 결과가 어긋났다. 대운 시작 나이도 그만큼 밀렸다.
 *
 * 음력을 계산하면서 태양 황경을 구하는 코드를 이미 만들었으므로 여기서도
 * 그대로 쓴다. 절기는 태양 황경이 15도의 배수가 되는 순간이고, 사주가
 * 쓰는 열두 절기는 315도에서 30도씩 나아간 자리다.
 */

import { julianDayNumber } from "./julian";
import { solarLongitudeTime } from "./lunar/newMoon";

/** 한국 표준시. 절기가 든 날짜를 가르는 기준이다. */
const KST_OFFSET_DAYS = 9 / 24;

/**
 * 월지를 가르는 열두 절기의 태양 황경.
 *
 * 인월이 시작되는 입춘이 315도이고 거기서 30도씩 나아간다.
 */
export function termLongitude(termIndex: number): number {
  return (315 + 30 * (((termIndex % 12) + 12) % 12)) % 360;
}

/** 절기 이름. 화면에 쓰지는 않지만 근거를 밝힐 때 필요하다. */
export const TERM_NAMES = [
  "입춘", "경칩", "청명", "입하", "망종", "소서",
  "입추", "백로", "한로", "입동", "대설", "소한",
] as const;

/**
 * 그 해 어떤 절기가 든 날의 율리우스일.
 *
 * `termIndex` 0 이 입춘이고 11 이 소한이다. 소한은 해가 바뀐 1월에 든다.
 */
export function termJdn(year: number, termIndex: number): number {
  const idx = ((termIndex % 12) + 12) % 12;
  const lon = termLongitude(idx);

  // 절기가 드는 달을 어림해 계산의 출발점으로 삼는다.
  const approxMonth = idx === 11 ? 1 : idx + 2;
  const approxYear = idx === 11 ? year + 1 : year;
  const guess = julianDayNumber(approxYear, approxMonth, 6);

  const exact = solarLongitudeTime(lon, guess - 0.5);
  return Math.floor(exact + KST_OFFSET_DAYS + 0.5);
}

/**
 * 그 날짜가 몇 번째 절기 구간에 드는지 구한다.
 *
 * 반환값 0 이 인월이고 11 이 축월이다.
 */
export function solarTermIndexAt(year: number, month: number, day: number): number {
  const jdn = julianDayNumber(year, month, day);

  // 입춘 전이면 지난해 절기 구간에 든다.
  const base = jdn < termJdn(year, 0) ? year - 1 : year;

  for (let i = 11; i >= 0; i -= 1) {
    if (jdn >= termJdn(base, i)) return i;
  }

  // 여기까지 오면 지난해 소한 구간이다.
  return 11;
}

/** 입춘을 지났는지로 사주에서 세는 해를 정한다. */
export function sajuYearAt(year: number, month: number, day: number): number {
  return julianDayNumber(year, month, day) >= termJdn(year, 0) ? year : year - 1;
}

/**
 * 다음 절입일까지, 또는 앞선 절입일부터의 날수.
 *
 * 대운이 시작되는 나이를 셀 때 쓴다.
 */
export function daysToTerm(
  year: number,
  month: number,
  day: number,
  direction: 1 | -1,
): number {
  const jdn = julianDayNumber(year, month, day);
  const idx = solarTermIndexAt(year, month, day);
  const base = jdn < termJdn(year, 0) ? year - 1 : year;

  if (direction === 1) {
    // 다음 절기는 해를 넘길 수 있다.
    const next = idx === 11 ? termJdn(base + 1, 0) : termJdn(base, idx + 1);
    return next - jdn;
  }

  return jdn - termJdn(base, idx);
}
