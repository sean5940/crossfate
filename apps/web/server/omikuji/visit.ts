/**
 * 뽑기 방문 구분이다 (ADR-0035 2.8·6절). 순수 모듈이다.
 *
 * `kstDayDiff`·`drawVisit` 은 TASK-1 이 채운다. 지금은 타입이 허용하는 중립값을 돌려준다.
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";

import type { OmikujiDrawIndex, OmikujiVisit } from "./grades";

export const RETURN_WINDOW_DAYS = 7;

export interface DrawKey {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
}

/** to − from 날짜 수. 'YYYY-MM-DD' 를 UTC 자정으로 읽어 센다. */
export function kstDayDiff(from: DateKey, to: DateKey): number {
  void from;
  void to;
  return 0;
}

/** history 는 그 토큰의 모든 행이다(current 가 들어 있어도 된다). current 보다 뒤의 행은 보지 않는다. */
export function drawVisit(history: readonly DrawKey[], current: DrawKey): OmikujiVisit {
  void history;
  void current;
  return "first";
}
