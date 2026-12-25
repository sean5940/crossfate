/**
 * 환갑·칠순·팔순 같은 잔칫날을 양력으로 찾는다. 하위 경로 `@crossfate/engines/birth-year/feasts` 로 부른다.
 * 음력 달은 `anniversary` 의 셈을 그대로 쓴다. 시계를 읽지 않는다.
 */
import { CONVERT_RANGE, lunarOf, occurrences } from "../anniversary";
import { dayNumberOf, isCivilDate, weekdayOf, type CivilDate } from "./age";
import { feastYear, type FeastId, type FeastRule } from "./korean-life";

export interface FeastBirth {
  calendar: "solar" | "lunar";
  /** 음력 생일이면 음력 해다. 섣달에 태어난 사람은 양력 해보다 하나 적다. */
  year: number;
  month: number;
  day: number;
}

export interface FeastDay {
  /** YYYY-MM-DD */
  date: string;
  /** 그해에 그날이 없어 하루 앞당겼는가. 음력 30일과 양력 2월 29일이다. */
  clamped: boolean;
}

const SATURDAY = 6;
const DAY_MS = 86_400_000;

const two = (n: number): string => String(n).padStart(2, "0");
const textOf = ({ year, month, day }: CivilDate): string => `${year}-${two(month)}-${two(day)}`;

export function civilOf(date: string): CivilDate {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return { year, month, day };
}

const shifted = (date: string, days: number): string => new Date((dayNumberOf(civilOf(date)) + days) * DAY_MS).toISOString().slice(0, 10);

/** 그 음력 해의 평달 생일이다. 음력 11·12월은 양력으로 다음 해에 드는 일이 있어 음력 해로 고른다. */
function lunarDayIn(lunarYear: number, month: number, day: number): FeastDay | null {
  const found = occurrences({ month, day, leap: false }, { from: lunarYear, to: lunarYear + 1, leapRule: "plain", eve: false }).find(
    (one) => one.lunarYear === lunarYear,
  );
  return found === undefined ? null : { date: found.date, clamped: found.clamped };
}

/** 그 이름을 챙기는 생일이다. 만 나이로 따로 챙기지 않는 이름과 2050년을 넘는 음력 날은 null 이다. */
export function feastDay({ calendar, year, month, day }: FeastBirth, id: FeastId, rule: FeastRule): FeastDay | null {
  const at = feastYear(year, id, rule);
  if (at === null) return null;
  if (calendar === "lunar") {
    const found = lunarDayIn(at, month, day);
    return found === null || found.date > CONVERT_RANGE.to ? null : found;
  }
  const same = { year: at, month, day };
  return isCivilDate(same) ? { date: textOf(same), clamped: false } : { date: textOf({ ...same, day: day - 1 }), clamped: true };
}

export interface LunarBirth {
  lunarYear: number;
  /** 양력으로 태어난 날. YYYY-MM-DD */
  solar: string;
}

/**
 * 태어난 해와 음력 월일로 양력 생일을 찾는다. 사람은 해를 양력으로도 음력으로도 적는다.
 * 그래서 양력으로 그해에 드는 날과 음력으로 그해인 날을 모두 낸다. 둘이 다르면 부르는 쪽이 되묻는다.
 */
export function lunarBirths(year: number, month: number, day: number): readonly LunarBirth[] {
  return [year - 1, year].flatMap((lunarYear) => {
    const found = lunarDayIn(lunarYear, month, day);
    if (found === null || found.clamped) return [];
    return lunarYear === year || civilOf(found.date).year === year ? [{ lunarYear, solar: found.date }] : [];
  });
}

/** 그날의 바로 앞과 바로 뒤 토요일이다. 그날이 이미 주말이면 null 이다. */
export function saturdaysAround(date: string): { before: string; after: string } | null {
  const weekday = weekdayOf(civilOf(date));
  if (weekday === SATURDAY || weekday === 0) return null;
  return { before: shifted(date, -weekday - 1), after: shifted(date, SATURDAY - weekday) };
}

export function holidayOn(date: string): "seollal" | "chuseok" | null {
  const { month, day, leap } = lunarOf(date);
  if (leap) return null;
  if (month === 1 && day === 1) return "seollal";
  return month === 8 && day === 15 ? "chuseok" : null;
}
