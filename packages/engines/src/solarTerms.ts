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
 *
 * 절기가 든 날짜는 태어난 곳의 표준시로 가른다. 같은 순간이라도 서울에서는
 * 5일이고 뉴욕에서는 4일일 수 있다. `offset` 은 UTC 기준 분이다. 받지 않으면
 * 한국 표준시로 가른다.
 */

import { julianDayNumber } from "./julian";
import { jdnToSolar } from "./lunar";
import { solarLongitudeTime } from "./lunar/newMoon";
import type { JieTermId } from "./solar-term-table.generated";
import { DEFAULT_TZ_OFFSET } from "./types";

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
export function termJdn(
  year: number,
  termIndex: number,
  offset = DEFAULT_TZ_OFFSET,
): number {
  const idx = ((termIndex % 12) + 12) % 12;
  const lon = termLongitude(idx);

  // 절기가 드는 달을 어림해 계산의 출발점으로 삼는다.
  const approxMonth = idx === 11 ? 1 : idx + 2;
  const approxYear = idx === 11 ? year + 1 : year;
  const guess = julianDayNumber(approxYear, approxMonth, 6);

  const exact = solarLongitudeTime(lon, guess - 0.5);
  return Math.floor(exact + offset / 1440 + 0.5);
}

/**
 * 그 날짜가 몇 번째 절기 구간에 드는지 구한다.
 *
 * 반환값 0 이 인월이고 11 이 축월이다.
 */
export function solarTermIndexAt(
  year: number,
  month: number,
  day: number,
  offset = DEFAULT_TZ_OFFSET,
): number {
  const jdn = julianDayNumber(year, month, day);

  // 입춘 전이면 지난해 절기 구간에 든다.
  const base = jdn < termJdn(year, 0, offset) ? year - 1 : year;

  for (let i = 11; i >= 0; i -= 1) {
    if (jdn >= termJdn(base, i, offset)) return i;
  }

  // 여기까지 오면 지난해 소한 구간이다.
  return 11;
}

/** 입춘을 지났는지로 사주에서 세는 해를 정한다. */
export function sajuYearAt(
  year: number,
  month: number,
  day: number,
  offset = DEFAULT_TZ_OFFSET,
): number {
  return julianDayNumber(year, month, day) >= termJdn(year, 0, offset) ? year : year - 1;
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
  offset = DEFAULT_TZ_OFFSET,
): number {
  const jdn = julianDayNumber(year, month, day);
  const idx = solarTermIndexAt(year, month, day, offset);
  const base = jdn < termJdn(year, 0, offset) ? year - 1 : year;

  if (direction === 1) {
    // 다음 절기는 해를 넘길 수 있다.
    const next = idx === 11 ? termJdn(base + 1, 0, offset) : termJdn(base, idx + 1, offset);
    return next - jdn;
  }

  return jdn - termJdn(base, idx, offset);
}

/** 절입 시각의 출처. 표에서 읽었으면 `kasi`, 지금 계산했으면 `computed` 다. */
export type SolarTermBasis = "kasi" | "computed";

/** `termJdn` 의 `termIndex` 순서와 같다. */
const JIE_TERM_ORDER: readonly JieTermId[] = [
  "ipchun", "gyeongchip", "cheongmyeong", "ipha", "mangjong", "soseo",
  "ipchu", "baengno", "hallo", "ipdong", "daeseol", "sohan",
];

/**
 * 그 해 어떤 절이 드는 시각.
 *
 * 지금은 표를 읽지 않는 스텁이다. 항상 지금 계산한 절입일의 한국 시각 0시를
 * 낸다(`computed`). 분 단위 시각은 표를 채우는 TASK-1 이 내놓는다.
 */
export function jieEntry(
  year: number,
  term: JieTermId,
): { at: Date; basis: SolarTermBasis } {
  const day = jdnToSolar(termJdn(year, JIE_TERM_ORDER.indexOf(term)));
  const at = new Date(Date.UTC(day.year, day.month - 1, day.day) - DEFAULT_TZ_OFFSET * 60_000);
  return { at, basis: "computed" };
}

/**
 * 지금 계산한 절입 시각에서 표 시각을 뺀 분. 표에 없으면 null.
 *
 * 지금은 표가 비어 늘 null 이다.
 */
export function solarTermDriftMinutes(_year: number, _term: JieTermId): number | null {
  return null;
}
