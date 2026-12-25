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
 *
 * 날짜로 가를 때도 표(KASI 24절기)에 있는 해는 표의 순간을 그 시차의 날짜로 내린다.
 * 직접 계산한 순간은 표와 많게는 21분 달라 자정 언저리에 든 절기는 날짜가 하루 어긋났다.
 */

import { julianDayNumber } from "./julian";
import { solarLongitudeTime } from "./lunar/newMoon";
import { SOLAR_TERM_TABLE, type JieTermId } from "./solar-term-table.generated";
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
  return Math.floor(termMoment(year, termIndex) + offset / 1440 + 0.5);
}

/** 그 해 어떤 절기가 드는 순간의 율리우스일(소수). `termJdn` 이 이 값을 날짜로 내린다. */
function termMoment(year: number, termIndex: number): number {
  const idx = ((termIndex % 12) + 12) % 12;
  const lon = termLongitude(idx);

  // 절기가 드는 달을 어림해 계산의 출발점으로 삼는다.
  const approxMonth = idx === 11 ? 1 : idx + 2;
  const approxYear = idx === 11 ? year + 1 : year;
  const guess = julianDayNumber(approxYear, approxMonth, 6);

  return solarLongitudeTime(lon, guess - 0.5);
}

/**
 * 날짜로 가를 때 쓰는 절입일. 표에 있으면 표의 순간을 그 시차의 날짜로 내리고 없으면 `termJdn` 이다.
 *
 * `useTable` 을 끄면 늘 `termJdn` 이다. 고치기 전 계산과 견줄 때만 끈다(`term_table` 갈래).
 */
function entryJdn(year: number, termIndex: number, offset: number, useTable: boolean): number {
  const fromTable = useTable ? TABLE_MS.get(`${year}:${JIE_TERM_ORDER[termIndex]!}`) : undefined;
  if (fromTable === undefined) return termJdn(year, termIndex, offset);
  return Math.floor((fromTable + offset * MINUTE_MS) / DAY_MS) + UNIX_EPOCH_JDN;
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
  useTable = true,
): number {
  const jdn = julianDayNumber(year, month, day);

  // 입춘 전이면 지난해 절기 구간에 든다.
  const base = jdn < entryJdn(year, 0, offset, useTable) ? year - 1 : year;

  for (let i = 11; i >= 0; i -= 1) {
    if (jdn >= entryJdn(base, i, offset, useTable)) return i;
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
  useTable = true,
): number {
  return julianDayNumber(year, month, day) >= entryJdn(year, 0, offset, useTable) ? year : year - 1;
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
  useTable = true,
): number {
  const jdn = julianDayNumber(year, month, day);
  const idx = solarTermIndexAt(year, month, day, offset, useTable);
  const base = jdn < entryJdn(year, 0, offset, useTable) ? year - 1 : year;

  if (direction === 1) {
    // 다음 절기는 해를 넘길 수 있다.
    const next = idx === 11 ? entryJdn(base + 1, 0, offset, useTable) : entryJdn(base, idx + 1, offset, useTable);
    return next - jdn;
  }

  return jdn - entryJdn(base, idx, offset, useTable);
}

/** 절입 시각의 출처. 표에서 읽었으면 `kasi`, 지금 계산했으면 `computed` 다. */
export type SolarTermBasis = "kasi" | "computed";

/** `termJdn` 의 `termIndex` 순서와 같다. */
export const JIE_TERM_ORDER: readonly JieTermId[] = [
  "ipchun", "gyeongchip", "cheongmyeong", "ipha", "mangjong", "soseo",
  "ipchu", "baengno", "hallo", "ipdong", "daeseol", "sohan",
];

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** 1970-01-01 의 율리우스일 번호. */
const UNIX_EPOCH_JDN = 2_440_588;
const KST_OFFSET_MINUTES = 540;

/** 표 시각(`YYYY-MM-DDTHH:mm`, 한국 표준시)을 순간(UTC 밀리초)으로 바꾼다. */
function kstToMs(kst: string): number {
  return Date.parse(`${kst}:00Z`) - KST_OFFSET_MINUTES * MINUTE_MS;
}

/** 표를 해·절로 찾는다. `missingYears` 의 해는 항목이 없어 찾지 못한다. */
const TABLE_MS = new Map<string, number>(
  SOLAR_TERM_TABLE.entries.map((entry) => [`${entry.year}:${entry.term}`, kstToMs(entry.kst)]),
);

/** 열두 절이 모두 표에 있는 해. */
const TABLE_YEARS = new Set<number>(
  SOLAR_TERM_TABLE.entries
    .map((entry) => entry.year)
    .filter((year) => JIE_TERM_ORDER.every((term) => TABLE_MS.has(`${year}:${term}`))),
);

/** 그 해 열두 절의 시각이 모두 표에 있는가. 없으면 기둥은 날짜 단위로 센다. */
export function hasTableYear(year: number): boolean {
  return TABLE_YEARS.has(year);
}

/** 지금 계산한 절입 순간을 분 단위로 맞춘 UTC 밀리초. */
function computedMs(year: number, term: JieTermId): number {
  const jd = termMoment(year, JIE_TERM_ORDER.indexOf(term));
  return Math.round(((jd - 2_440_587.5) * 86_400_000) / MINUTE_MS) * MINUTE_MS;
}

/**
 * 그 해 어떤 절이 드는 시각.
 *
 * 표(KASI 24절기)에 있으면 그 시각이고 출처는 `kasi` 다. 표 범위 밖 해와
 * `missingYears` 의 해는 태양 황경으로 지금 계산한 순간을 분 단위로 맞춰 낸다
 * (`computed`). 시계를 읽지 않는다. 소한은 해가 바뀐 1월에 든다.
 */
export function jieEntry(
  year: number,
  term: JieTermId,
): { at: Date; basis: SolarTermBasis } {
  const fromTable = TABLE_MS.get(`${year}:${term}`);
  if (fromTable !== undefined) return { at: new Date(fromTable), basis: "kasi" };
  return { at: new Date(computedMs(year, term)), basis: "computed" };
}

/** 지금 계산한 절입 시각에서 표 시각을 뺀 분. 표에 없으면 null. */
export function solarTermDriftMinutes(year: number, term: JieTermId): number | null {
  const fromTable = TABLE_MS.get(`${year}:${term}`);
  if (fromTable === undefined) return null;
  return Math.round((computedMs(year, term) - fromTable) / MINUTE_MS);
}
