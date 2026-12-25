/**
 * 태어난 날과 오늘로 나이와 날수를 센다.
 *
 * 브라우저의 입력 도구도 이 파일만 따로 가져온다(`@crossfate/engines/birth-year/age`). 그래서 다른
 * 엔진 파일을 import 하지 않는다. 시계를 읽지 않고 지금 때는 인자로 받는다.
 */

export interface CivilDate {
  year: number;
  /** 1~12 다. */
  month: number;
  day: number;
}

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;

/** 그 순간이 어느 날인지 UTC 기준 분으로 적은 시간대에서 읽는다. 한국은 540 이다. */
export function civilDateAt(now: Date, offsetMinutes: number): CivilDate {
  const local = new Date(now.getTime() + offsetMinutes * MINUTE_MS);
  return { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() };
}

/** 1970년 1월 1일을 0 으로 세는 날 번호다. */
export function dayNumberOf({ year, month, day }: CivilDate): number {
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}

/** 일요일이 0 이다. */
export function weekdayOf(date: CivilDate): number {
  return (((dayNumberOf(date) + 4) % 7) + 7) % 7;
}

/** 달력에 있는 날인가. */
export function isCivilDate({ year, month, day }: CivilDate): boolean {
  if (![year, month, day].every(Number.isInteger) || month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 앞이 이르면 음수, 같으면 0, 늦으면 양수다. */
export function compareDates(a: CivilDate, b: CivilDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

/** 그해의 생일이다. 2월 29일생은 평년에 3월 1일부터 한 살을 더한다. */
export function birthdayIn(year: number, birth: CivilDate): CivilDate {
  const same = { year, month: birth.month, day: birth.day };
  return isCivilDate(same) ? same : { year, month: 3, day: 1 };
}

/** 만 나이. 생일이 되는 날부터 한 살을 더한다. 태어나기 전이면 null 이다. */
export function fullAge(birth: CivilDate, on: CivilDate): number | null {
  if (compareDates(on, birth) < 0) return null;
  const turned = compareDates(on, birthdayIn(on.year, birth)) >= 0;
  return on.year - birth.year - (turned ? 0 : 1);
}

/** 태어난 해만 알 때 그해에 지나는 만 나이 둘이다. 태어난 해에는 생일 앞이 없어 `before` 가 null 이다. */
export function fullAgesIn(birthYear: number, year: number): { before: number | null; after: number } {
  const after = year - birthYear;
  return { before: after > 0 ? after - 1 : null, after };
}

/** 태어나면 한 살이고 해가 바뀔 때마다 한 살을 더하는 나이다. 한국의 세는나이, 일본의 가조에도시, 중국의 허세가 같다. */
export function countingAge(birthYear: number, year: number): number {
  return year - birthYear + 1;
}

/** 태어난 날을 1일째로 센 날수다. 백일을 세는 법과 같다. 태어나기 전이면 null 이다. */
export function dayOfLife(birth: CivilDate, on: CivilDate): number | null {
  const passed = dayNumberOf(on) - dayNumberOf(birth);
  return passed < 0 ? null : passed + 1;
}

/** 다음 생일과 그날 되는 만 나이다. 오늘이 생일이면 오늘이고 `days` 는 0 이다. */
export function nextBirthday(birth: CivilDate, on: CivilDate): { date: CivilDate; days: number; age: number } {
  const thisYear = birthdayIn(on.year, birth);
  const date = compareDates(thisYear, on) >= 0 ? thisYear : birthdayIn(on.year + 1, birth);
  return { date, days: dayNumberOf(date) - dayNumberOf(on), age: date.year - birth.year };
}

/**
 * 두 기준으로 센 띠의 해다. 하나는 설날, 하나는 입춘에 바뀐다.
 * 입춘날에 태어났으면 시각을 알아야 해서 `ipchunDay` 가 참이고 `byIpchun` 은 새 해다.
 */
export function signYearsOf(
  birth: CivilDate,
  { newYear, ipchun }: { newYear: CivilDate; ipchun: { date: CivilDate } },
): { byNewYear: number; byIpchun: number; ipchunDay: boolean } {
  const toIpchun = compareDates(birth, ipchun.date);
  return {
    byNewYear: compareDates(birth, newYear) >= 0 ? birth.year : birth.year - 1,
    byIpchun: toIpchun >= 0 ? birth.year : birth.year - 1,
    ipchunDay: toIpchun === 0,
  };
}
