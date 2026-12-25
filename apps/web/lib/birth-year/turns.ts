/**
 * 한 해의 설날과 입춘, 그 둘로 그리는 날짜 띠다. 서버와 브라우저가 같이 쓰는 순수 모듈이다.
 * 백 해 가까운 표를 브라우저에 넘기므로 한 해를 숫자 일곱 개로 줄여 싣는다.
 */
import { dayNumberOf, signYearsOf, type CivilDate } from "@crossfate/engines/birth-year/age";

/** 해, 설날의 달과 날, 입춘의 달과 날과 시와 분이다. */
export type TurnRow = readonly [
  year: number,
  newYearMonth: number,
  newYearDay: number,
  ipchunMonth: number,
  ipchunDay: number,
  ipchunHour: number,
  ipchunMinute: number,
];

export interface TurnDates {
  year: number;
  newYear: CivilDate;
  ipchun: { date: CivilDate; hour: number; minute: number };
}

export function readTurn([year, newYearMonth, newYearDay, month, day, hour, minute]: TurnRow): TurnDates {
  return {
    year,
    newYear: { year, month: newYearMonth, day: newYearDay },
    ipchun: { date: { year, month, day }, hour, minute },
  };
}

/** 띠의 지지 번호다. 1900년이 쥐의 해다. */
export const branchOfYear = (year: number): number => (((year - 4) % 12) + 12) % 12;

/** 생일의 띠다. `saju` 는 입춘으로 센 띠이고 입춘날에 태어났으면 `ipchunDay` 가 참이다. */
export function signsOfBirthday(birth: CivilDate, turn: TurnDates): { common: number; saju: number; ipchunDay: boolean } {
  const { byNewYear, byIpchun, ipchunDay } = signYearsOf(birth, turn);
  return { common: branchOfYear(byNewYear), saju: branchOfYear(byIpchun), ipchunDay };
}

/** 경계 뒤로 두 주를 더 그려 바뀐 띠의 칸에도 이름이 들어갈 폭을 남긴다. */
const DAYS_AFTER_TURN = 14;

export interface Ribbon {
  /** 띠의 마지막 날이다. */
  end: CivilDate;
  /** 왼쪽 끝을 0, 오른쪽 끝을 100 으로 본 자리다. */
  newYearAt: number;
  ipchunAt: number;
  /** 1월 1일과 그 뒤 달마다의 1일이다. */
  ticks: readonly { date: CivilDate; at: number }[];
  /** 그 생일의 자리다. 띠 밖이면 null 이다. */
  placeOf(birth: CivilDate): number | null;
}

/** 서버와 브라우저가 같은 글자를 내도록 자릿수를 고정한다. */
const percent = (part: number, whole: number) => Number(((part / whole) * 100).toFixed(2));

export function ribbonOf({ year, newYear, ipchun }: TurnDates): Ribbon {
  const first = dayNumberOf({ year, month: 1, day: 1 });
  const lastTurn = Math.max(dayNumberOf(newYear), dayNumberOf(ipchun.date));
  const days = lastTurn + DAYS_AFTER_TURN - first;
  const endAt = new Date((first + days - 1) * 86_400_000);
  const offset = (date: CivilDate) => dayNumberOf(date) - first;
  return {
    end: { year, month: endAt.getUTCMonth() + 1, day: endAt.getUTCDate() },
    newYearAt: percent(offset(newYear), days),
    ipchunAt: percent(offset(ipchun.date) + (ipchun.hour * 60 + ipchun.minute) / 1440, days),
    ticks: [1, 2, 3]
      .map((month) => ({ year, month, day: 1 }))
      .filter((date) => offset(date) < days - 3)
      .map((date) => ({ date, at: percent(offset(date), days) })),
    placeOf(birth) {
      const at = offset(birth);
      return birth.year === year && at < days ? percent(at + 0.5, days) : null;
    },
  };
}
