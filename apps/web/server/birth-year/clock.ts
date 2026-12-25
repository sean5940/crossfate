/** 요청 받은 순간으로 올해와 새해를 정한다. 나이표·해 소개·삼재 쪽의 해 숫자가 모두 여기서 나온다. */
import { civilDateAt, type CivilDate } from "@crossfate/engines/birth-year/age";

export interface YearClock {
  today: CivilDate;
  thisYear: number;
  nextYear: number;
  /** 제목에 쓰는 해다. 11월과 12월에는 새해를 찾는 사람이 많아 새해를 쓴다. */
  titleYear: number;
}

const NEXT_YEAR_FROM_MONTH = 11;

export function yearClock(now: Date, offsetMinutes: number): YearClock {
  const today = civilDateAt(now, offsetMinutes);
  const nextYear = today.year + 1;
  return {
    today,
    thisYear: today.year,
    nextYear,
    titleYear: today.month >= NEXT_YEAR_FROM_MONTH ? nextYear : today.year,
  };
}
