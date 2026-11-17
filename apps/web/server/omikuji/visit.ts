/**
 * 뽑기 방문 구분이다 (ADR-0035 2.8·6절). 순수 모듈이다.
 *
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";

import type { OmikujiDrawIndex, OmikujiVisit } from "./grades";

export const RETURN_WINDOW_DAYS = 7;

const MS_PER_DAY = 86_400_000;

export interface DrawKey {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
}

/** to − from 날짜 수. 'YYYY-MM-DD' 를 UTC 자정으로 읽어 센다. */
export function kstDayDiff(from: DateKey, to: DateKey): number {
  return Math.round((dayStartMs(to) - dayStartMs(from)) / MS_PER_DAY);
}

function dayStartMs(day: DateKey): number {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  return Date.UTC(year, month - 1, date);
}

/**
 * history 는 그 토큰의 모든 행이다(current 가 들어 있어도 된다). current 보다 뒤의 행은 보지 않는다.
 * 앞선 행이 없으면 first 다. 앞선 행이 모두 첫 뽑기 날 하나에 있고 current 가 그 날 다음 날부터 7일 안의 첫 회차면 return 이다.
 * 그 밖은 repeat 다.
 */
export function drawVisit(history: readonly DrawKey[], current: DrawKey): OmikujiVisit {
  const earlier = history.filter(
    (row) => row.kstDay < current.kstDay || (row.kstDay === current.kstDay && row.drawIndex < current.drawIndex),
  );
  const firstDay = earlier.map((row) => row.kstDay).sort()[0];
  if (firstDay === undefined) return "first";
  const onlyFirstDay = earlier.every((row) => row.kstDay === firstDay);
  const withinWindow = current.kstDay > firstDay && kstDayDiff(firstDay, current.kstDay) <= RETURN_WINDOW_DAYS;
  return onlyFirstDay && withinWindow && current.drawIndex === 1 ? "return" : "repeat";
}
