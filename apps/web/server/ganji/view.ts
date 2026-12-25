/** 육십갑자 표에 그릴 값이다. 처음 채우는 해와 올해·내년 줄이 한국의 오늘을 따라간다. */
import { yearTurn } from "@crossfate/engines/birth-year";
import { compareDates } from "@crossfate/engines/birth-year/age";

import { BOARD } from "@/content/ganji/ko";
import { GANJI_EVENTS, type GanjiEvent } from "@/content/ganji/events";
import { fillTemplate } from "@/lib/fill-template";
import { ganjiIndex, ganjiName, SEOLLAL_FROM, SEOLLAL_TO, SIXTY } from "@/lib/ganji/year";
import { yearsBetween } from "@/lib/birth-year/years";
import { yearClock } from "@/server/birth-year/clock";

/** 한국 시각이다. */
const KOREA_OFFSET = 540;

/** 큰 표와 종이가 시작하는 갑자년이다. 두 바퀴를 적어 2043년까지 간다. */
export const YEARS_FROM = 1924;
export const yearsOf = (index: number): readonly [number, number] => [YEARS_FROM + index, YEARS_FROM + index + 60];

const newYearOf = (year: number) => yearTurn(year, "korean", KOREA_OFFSET).newYear;

/** 1940년부터 해마다의 설날이다. 브라우저에 넘기므로 `207` 처럼 달과 날만 숫자로 담는다. */
export const SEOLLAL_DAYS: readonly number[] = yearsBetween(SEOLLAL_FROM, SEOLLAL_TO).map((year) => {
  const { month, day } = newYearOf(year);
  return month * 100 + day;
});

/** 설날 앞에는 이름이 언제 바뀌는지, 그 뒤에는 올해와 내년의 이름을 말한다. */
function nowLine(now: Date): string {
  const { today, thisYear, nextYear } = yearClock(now, KOREA_OFFSET);
  const name = ganjiName(ganjiIndex(thisYear));
  if (thisYear <= SEOLLAL_TO) {
    const newYear = newYearOf(thisYear);
    if (compareDates(today, newYear) < 0) {
      const eve = new Date(Date.UTC(newYear.year, newYear.month - 1, newYear.day - 1));
      return fillTemplate(BOARD.beforeSeollal, {
        eveMonth: eve.getUTCMonth() + 1,
        eveDay: eve.getUTCDate(),
        before: ganjiName(ganjiIndex(thisYear - 1)),
        month: newYear.month,
        day: newYear.day,
        name,
      });
    }
  }
  const [index, next] = [ganjiIndex(thisYear), ganjiIndex(nextYear)];
  return fillTemplate(BOARD.thisAndNext, { year: thisYear, n: index + 1, name, nextYear, nextN: next + 1, nextName: ganjiName(next) });
}

export interface GanjiRow {
  index: number;
  years: readonly [number, number];
  events: readonly GanjiEvent[];
}

const ROWS: readonly GanjiRow[] = SIXTY.map((index) => ({
  index,
  years: yearsOf(index),
  events: GANJI_EVENTS.filter(({ year }) => ganjiIndex(year) === index),
}));

export function ganjiView(now: Date) {
  return {
    /** 11월과 12월에는 새해를 찾는 사람이 많아 새해를 채운다. */
    firstYear: yearClock(now, KOREA_OFFSET).titleYear,
    nowLine: nowLine(now),
    groups: [0, 1, 2, 3, 4, 5].map((group) => ROWS.slice(group * 10, group * 10 + 10)),
  };
}

export type GanjiView = ReturnType<typeof ganjiView>;
