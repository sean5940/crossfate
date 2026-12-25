/**
 * 절기가 드는 시각이다. 한국천문연구원 달력자료에서 옮겼고 모두 한국 시각이다.
 * 2027년은 달력 쪽과 같은 자료(`content/calendar/2027.json`)를 읽고 앞뒤 해만 `terms.json` 에 둔다.
 *
 * 해마다 한 번 새해 값을 옮긴다. `official` 은 월력요항이 나온 뒤에 옮긴 값인지다.
 * 여기 값을 엔진 절기 표에 넣지 않는다. 엔진 표는 태어난 사람의 기둥을 가른다.
 */
import { CALENDAR_2027, type TermKey } from "@/content/calendar";

import data from "./terms.json";

export interface TermYear {
  year: number;
  official: boolean;
  /** `at` 은 한국 시각(`YYYY-MM-DDTHH:mm`)이고 든 차례대로다. */
  terms: readonly { key: TermKey; at: string }[];
}

export const TERM_SOURCE: string = data.source;

export const TERM_YEARS: readonly TermYear[] = [
  ...(data.years as TermYear[]),
  { year: CALENDAR_2027.year, official: true, terms: CALENDAR_2027.terms },
].sort((a, b) => a.year - b.year);
