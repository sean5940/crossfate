/**
 * 돌아가신 날과 장례 날로 삼우제, 일곱 번의 재, 백일, 첫 기일을 센다. 시계를 읽지 않고 오늘은 인자로 받는다.
 * 날짜는 모두 `YYYY-MM-DD` 이고 날수만 더한다. 시각과 시간대를 쓰지 않는다.
 *
 * 돌아가신 날과 장례 날이 첫째 날이다. 그래서 49일째는 48일 뒤이고 장례 날부터 셋째 날은 이틀 뒤다.
 */
import { lunarOf, occurrences, type LunarDate } from "@crossfate/engines/anniversary";

const DAY_MS = 86_400_000;

export const JAE_COUNT = 7;
/** 장례 날을 돌아가신 날부터 며칠째까지 고를 수 있는가. */
export const FUNERAL_SPAN = 30;
/** 돌아가신 날을 고르지 않았을 때 장례 날을 오늘 앞뒤로 며칠까지 고를 수 있는가. */
export const FUNERAL_ALONE = { before: 30, after: 14 } as const;
/** 돌아가신 달은 이달부터 거꾸로 이만큼 보인다. */
export const MONTH_COUNT = 14;

const dayNumber = (date: string): number => Date.parse(date) / DAY_MS;

export const addDays = (date: string, days: number): string => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string): number => dayNumber(to) - dayNumber(from);

/** 일요일이 0 이다. */
export const weekdayIndex = (date: string): number => new Date(date).getUTCDay();

/** 달력에 있는 날인가. 2월 29일은 윤년에만 있다. */
export function isRealDay(date: string): boolean {
  const time = Date.parse(date);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === date;
}

export interface FirstAnniversary {
  date: string;
  /** 그달에 그날이 없어 하루 당겼는가. 음력은 30일을 29일로, 양력은 2월 29일을 28일로 옮긴다. */
  moved: boolean;
}

export interface AfterDeath {
  /** 첫째 재부터 일곱째 재까지다. 마지막이 49재다. */
  jae: readonly string[];
  baegil: string;
  /** 돌아가신 날의 음력 날짜다. */
  lunar: LunarDate;
  firstLunar: FirstAnniversary;
  firstSolar: FirstAnniversary;
}

/**
 * 음력 첫 기일이다. 양력 해로 고르면 틀린다. 2027년 1월 5일의 첫 기일은 같은 해 12월 25일이라 음력 해로 고른다.
 * 윤달에 돌아가셨으면 이듬해 같은 달의 평달이고 그달에 30일이 없으면 29일이다.
 */
function firstLunarAnniversary(death: string, lunar: LunarDate): FirstAnniversary {
  const year = Number(death.slice(0, 4));
  const { month, day, leap } = lunar;
  const found = occurrences({ month, day, leap }, { from: year, to: year + 2, leapRule: "plain", eve: false }).find(({ lunarYear }) => lunarYear === lunar.year + 1);
  if (found === undefined) throw new Error("음력 첫 기일을 찾지 못했습니다");
  return { date: found.date, moved: found.clamped };
}

function firstSolarAnniversary(death: string): FirstAnniversary {
  const same = `${Number(death.slice(0, 4)) + 1}${death.slice(4)}`;
  return isRealDay(same) ? { date: same, moved: false } : { date: `${same.slice(0, 4)}-02-28`, moved: true };
}

export function countFromDeath(death: string): AfterDeath {
  const lunar = lunarOf(death);
  return {
    jae: Array.from({ length: JAE_COUNT }, (_, at) => addDays(death, (at + 1) * 7 - 1)),
    baegil: addDays(death, 99),
    lunar,
    firstLunar: firstLunarAnniversary(death, lunar),
    firstSolar: firstSolarAnniversary(death),
  };
}

export const samuOf = (funeral: string): string => addDays(funeral, 2);

/**
 * 옛글로 센 삼우제다. 재우는 장례 뒤의 첫 유일(을·정·기·신·계)이고 삼우는 그 뒤의 첫 강일(갑·병·무·경·임)이다.
 * 장례 날이 강일이면 이틀 뒤, 유일이면 사흘 뒤가 된다.
 */
export function oldSamuOf(funeral: string): string {
  // 1970년 1월 1일은 신사일이라 7을 더하면 갑이 0 이 된다.
  const stem = (((dayNumber(funeral) + 7) % 10) + 10) % 10;
  return addDays(funeral, stem % 2 === 0 ? 2 : 3);
}

export type DayProblem = "no_such_day" | "future_death" | "funeral_before_death";

export interface Picked {
  death: string | null;
  funeral: string | null;
}

/** 고른 두 날로 셈할 수 있는지다. 장례 날만 틀렸으면 돌아가신 날로 세는 것은 그대로 낸다. */
export function countDays({ death, funeral }: Picked, today: string): { problem: DayProblem | null; fromDeath: AfterDeath | null; samu: string | null } {
  if ([death, funeral].some((date) => date !== null && !isRealDay(date))) return { problem: "no_such_day", fromDeath: null, samu: null };
  if (death !== null && death > today) return { problem: "future_death", fromDeath: null, samu: null };
  const fromDeath = death === null ? null : countFromDeath(death);
  if (death !== null && funeral !== null && funeral < death) return { problem: "funeral_before_death", fromDeath, samu: null };
  return { problem: null, fromDeath, samu: funeral === null ? null : samuOf(funeral) };
}

export type RowKey = "samu" | `jae${1 | 2 | 3 | 4 | 5 | 6 | 7}` | "baegil" | "first_lunar" | "first_solar";

/** 날을 고르기 전의 차례다. 고른 뒤에는 날짜 차례로 바뀐다. */
export const ROW_KEYS = ["samu", "jae1", "jae2", "jae3", "jae4", "jae5", "jae6", "jae7", "baegil", "first_lunar", "first_solar"] as const satisfies readonly RowKey[];

export interface DayRow {
  key: RowKey;
  date: string | null;
}

/** 모든 날짜 표의 줄이다. 날짜가 같으면 위의 차례를 지키고 날짜가 없는 줄은 뒤로 간다. */
export function dayRows(fromDeath: AfterDeath | null, samu: string | null): readonly DayRow[] {
  const dateOf = (key: RowKey): string | null => {
    if (key === "samu") return samu;
    if (fromDeath === null) return null;
    if (key === "baegil") return fromDeath.baegil;
    if (key === "first_lunar") return fromDeath.firstLunar.date;
    if (key === "first_solar") return fromDeath.firstSolar.date;
    return fromDeath.jae[Number(key.slice(3)) - 1] ?? null;
  };
  const rows = ROW_KEYS.map((key) => ({ key, date: dateOf(key) }));
  const last = "9999";
  // 정렬은 같은 날짜의 앞뒤를 바꾸지 않는다(ES2019).
  return rows.sort((a, b) => ((a.date ?? last) < (b.date ?? last) ? -1 : (a.date ?? last) > (b.date ?? last) ? 1 : 0));
}

export type Feast = "seol" | "chuseok";

export function feastOn(date: string): Feast | null {
  const { month, day, leap } = lunarOf(date);
  if (leap) return null;
  return month === 1 && day === 1 ? "seol" : month === 8 && day === 15 ? "chuseok" : null;
}

/** 49재와 붙은 명절이다. `at` 은 명절이 49재의 전날(-1), 같은 날(0), 다음 날(1) 가운데 어디인가다. */
export function feastNear(jae: string): { feast: Feast; at: -1 | 0 | 1 } | null {
  for (const at of [0, 1, -1] as const) {
    const feast = feastOn(addDays(jae, at));
    if (feast !== null) return { feast, at };
  }
  return null;
}

/** 49재가 월요일부터 금요일 사이일 때 바로 앞 토요일과 일요일이다. 오늘보다 앞선 날과 지난 49재에는 내지 않는다. */
export function weekendBefore(jae: string, today: string): readonly string[] {
  const weekday = weekdayIndex(jae);
  if (jae < today || weekday === 0 || weekday === 6) return [];
  return [addDays(jae, -weekday - 1), addDays(jae, -weekday)].filter((date) => date >= today);
}

export type JaeWay = "base" | "day48" | "next_day" | "from_funeral";
export type SamuWay = "base" | "next_day" | "old";

export interface Way<Key> {
  date: string;
  ways: readonly Key[];
}

/** 날이 같은 셈은 한 줄로 합치고 이른 날부터 늘어놓는다. */
function merged<Key>(found: readonly { way: Key; date: string }[]): readonly Way<Key>[] {
  const dates = [...new Set(found.map(({ date }) => date))].sort();
  return dates.map((date) => ({ date, ways: found.filter((each) => each.date === date).map(({ way }) => way) }));
}

export function jaeWays(death: string, funeral: string | null): readonly Way<JaeWay>[] {
  return merged<JaeWay>([
    { way: "base", date: addDays(death, 48) },
    { way: "day48", date: addDays(death, 47) },
    { way: "next_day", date: addDays(death, 49) },
    ...(funeral === null ? [] : [{ way: "from_funeral" as const, date: addDays(funeral, 48) }]),
  ]);
}

export function samuWays(funeral: string): readonly Way<SamuWay>[] {
  return merged<SamuWay>([
    { way: "base", date: samuOf(funeral) },
    { way: "next_day", date: addDays(funeral, 3) },
    { way: "old", date: oldSamuOf(funeral) },
  ]);
}

/** 이달부터 거꾸로 센 달(`YYYY-MM`)이다. */
export function deathMonths(today: string): readonly string[] {
  const [year, month] = today.split("-").map(Number) as [number, number];
  return Array.from({ length: MONTH_COUNT }, (_, back) => new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 7));
}

/** 그달의 날 가운데 오늘까지다. */
export function deathDays(month: string, today: string): readonly string[] {
  return Array.from({ length: 31 }, (_, at) => `${month}-${String(at + 1).padStart(2, "0")}`).filter((date) => isRealDay(date) && date <= today);
}

/** 고를 수 있는 장례 날이다. 돌아가신 날을 모르면 오늘 앞뒤로 낸다. */
export function funeralDays(death: string | null, today: string): readonly string[] {
  if (death !== null) return Array.from({ length: FUNERAL_SPAN }, (_, at) => addDays(death, at));
  const { before, after } = FUNERAL_ALONE;
  return Array.from({ length: before + after + 1 }, (_, at) => addDays(today, at - before));
}
