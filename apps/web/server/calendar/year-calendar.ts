/** 2027년의 날마다 음력, 공휴일, 명절, 절기, 손 없는 날을 붙인다. 화면·인쇄본·휴대폰 달력 파일이 모두 이 자료를 읽는다. */
import { isSonFreeDay } from "@crossfate/engines/date-tools";

import { CALENDAR_2027, type FolkKey, type HolidayKey, type TermKey } from "@/content/calendar";

export interface CalendarDay {
  /** 「2027-01-06」 꼴이다. */
  date: string;
  day: number;
  /** 일요일이 0 이다. */
  weekday: number;
  lunar: { month: number; day: number };
  sonFree: boolean;
  holiday: HolidayKey | null;
  folk: FolkKey | null;
  term: TermKey | null;
}

export interface CalendarMonth {
  month: number;
  days: readonly CalendarDay[];
}

export interface LongRest {
  from: CalendarDay;
  to: CalendarDay;
  length: number;
  /** 그 사이에 든 공휴일이다. 대체공휴일도 든다. */
  holidays: readonly HolidayKey[];
}

const DAY_MS = 86_400_000;
const { year: YEAR, lunarMonths, holidays, terms, folk } = CALENDAR_2027;

export { YEAR as CALENDAR_YEAR };

function lunarOf(date: string): CalendarDay["lunar"] {
  const month = lunarMonths.findLast(({ start }) => start <= date);
  if (!month) throw new Error(`${date} 의 음력 달이 자료에 없습니다`);
  return { month: month.month, day: (Date.parse(date) - Date.parse(month.start)) / DAY_MS + 1 };
}

function dayOf(time: number): CalendarDay {
  const at = new Date(time);
  const date = at.toISOString().slice(0, 10);
  const lunar = lunarOf(date);
  return {
    date,
    day: at.getUTCDate(),
    weekday: at.getUTCDay(),
    lunar,
    sonFree: isSonFreeDay({ ...lunar, year: YEAR, leap: false }),
    holiday: holidays.find((item) => item.date === date)?.key ?? null,
    folk: folk.find((item) => item.date === date)?.key ?? null,
    term: terms.find((item) => item.at.startsWith(date))?.key ?? null,
  };
}

const FIRST = Date.UTC(YEAR, 0, 1);

export const CALENDAR_DAYS: readonly CalendarDay[] = Array.from(
  { length: (Date.UTC(YEAR + 1, 0, 1) - FIRST) / DAY_MS },
  (_, index) => dayOf(FIRST + index * DAY_MS),
);

export const CALENDAR_MONTHS: readonly CalendarMonth[] = Array.from({ length: 12 }, (_, index) => ({
  month: index + 1,
  days: CALENDAR_DAYS.filter(({ date }) => Number(date.slice(5, 7)) === index + 1),
}));

export function isRestDay({ weekday, holiday }: CalendarDay): boolean {
  return weekday === 0 || holiday !== null;
}

function isOffDay(day: CalendarDay): boolean {
  return isRestDay(day) || day.weekday === 6;
}

/** 일요일과 공휴일을 더한 날수와 토요일까지 더한 날수다. */
export const REST_TOTALS = {
  off: CALENDAR_DAYS.filter(isRestDay).length,
  week: CALENDAR_DAYS.filter(isOffDay).length,
};

/** 토요일도 쉰다고 볼 때 사흘 이상 이어 쉬는 때다. */
export const LONG_RESTS: readonly LongRest[] = (() => {
  const runs: CalendarDay[][] = [];
  let run: CalendarDay[] = [];
  for (const day of CALENDAR_DAYS) {
    if (isOffDay(day)) {
      run.push(day);
      continue;
    }
    if (run.length > 0) runs.push(run);
    run = [];
  }
  if (run.length > 0) runs.push(run);
  return runs.flatMap((days) => {
    const [from, to] = [days[0], days.at(-1)];
    if (!from || !to || days.length < 3) return [];
    return [{ from, to, length: days.length, holidays: days.flatMap(({ holiday }) => holiday ?? []) }];
  });
})();

export const SON_FREE_DAYS: readonly CalendarDay[] = CALENDAR_DAYS.filter(({ sonFree }) => sonFree);

/** 일요일부터 이레씩 끊는다. 앞뒤 빈칸은 null 이다. */
export function weeksOf(days: readonly CalendarDay[]): (CalendarDay | null)[][] {
  const cells: (CalendarDay | null)[] = [...Array.from({ length: days[0]?.weekday ?? 0 }, () => null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/** 첫 화면에 보일 달이다. 2027년이 오기 전에는 1월, 지난 뒤에는 12월이다. 한국 날짜로 센다. */
export function monthToShow(now: Date): number {
  const korea = new Date(now.getTime() + 9 * 3_600_000);
  if (korea.getUTCFullYear() !== YEAR) return korea.getUTCFullYear() < YEAR ? 1 : 12;
  return korea.getUTCMonth() + 1;
}
