/**
 * 주 목록을 `nextWeekKey` 로 이어 만드는 도우미다 (TC-fortune-calendar-012·014·082 가 쓴다).
 *
 * - `weeksFrom(start, count)`: `start` 주부터 `nextWeekKey` 로 이은 `count` 주다. 스텁이 빈 문자열을 내도 `count` 개가 채워진다.
 * - `weeksThrough(start, end)`: `start` 주부터 `end` 주까지(양 끝 포함) 이은 목록이다. `end` 에 닿지 못해도 `MAX_WEEKS` 에서 멈춘다.
 *
 * 날짜 기대값은 이 파일이 아니라 시험이 `dates.ts` 의 UTC 정수 산술로 따로 계산한다. `nextWeekKey` 가 틀려도 목록 길이로 드러나게 하려는 것이다.
 */

import { nextWeekKey } from "@/server/fortune-calendar/kst-period";

const MAX_WEEKS = 2000;

export function weeksFrom(start: string, count: number): string[] {
  const weeks = [start];
  while (weeks.length < count) weeks.push(nextWeekKey(weeks.at(-1) ?? start));
  return weeks;
}

export function weeksThrough(start: string, end: string): string[] {
  const weeks = [start];
  while ((weeks.at(-1) ?? start) !== end && weeks.length < MAX_WEEKS) weeks.push(nextWeekKey(weeks.at(-1) ?? start));
  return weeks;
}
