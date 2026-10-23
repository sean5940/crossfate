/**
 * 이번 주 문장 사전의 스텁이다 (ADR-0005 6절 `weekly-dictionary.ts`). TASK-2 가 문장을 채운다.
 * 문장 사전은 빈 배열로 두고 시그니처가 값까지 정한 상수만 값을 둔다.
 */

import type { Element } from "./calendar-math";

/** 두 판에 같은 문자열이 없다. */
export const WEEKLY_LINE_POOLS: readonly [readonly string[], readonly string[]] = [[], []];

export const DATE_COURSE_DAYS: readonly string[] = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"];

export const DATE_COURSE_PARTS: readonly string[] = ["오전", "오후", "저녁"];

export const DATE_COURSE_PLACE_KINDS: Readonly<Record<Element, readonly [string, string]>> = {
  wood: ["", ""],
  fire: ["", ""],
  earth: ["", ""],
  metal: ["", ""],
  water: ["", ""],
};

/** 키는 장소 종류다. */
export const DATE_COURSE_ACTIVITIES: Readonly<Record<string, readonly [string, string, string]>> = {};

export const DATE_COURSE_TEMPLATE = "<시간대> · <장소 종류> · <활동>";
