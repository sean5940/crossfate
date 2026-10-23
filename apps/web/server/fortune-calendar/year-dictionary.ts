/**
 * 올해 운세 문장 사전의 스텁이다 (ADR-0005 6절 `year-dictionary.ts`). TASK-5 가 문장을 채운다.
 * 문장 사전은 빈 배열로 두고 열 개 십신 키는 모두 빈 배열이다.
 */

import type { TenGod } from "./calendar-math";

/** 개인년 1~9 마다 하나라서 아홉 문장이다. */
export const YEAR_FORTUNE_LINES: Readonly<Record<TenGod, readonly string[]>> = {
  bigyeon: [],
  geopjae: [],
  siksin: [],
  sanggwan: [],
  pyeonjae: [],
  jeongjae: [],
  pyeongwan: [],
  jeonggwan: [],
  pyeonin: [],
  jeongin: [],
};

export const YEAR_MATCH_LINES: readonly string[] = [];

export const WORK_YEAR_LINES: readonly string[] = [];

/** `WORK_YEAR_LINES` 와 같은 문자열이 없다. */
export const WORK_TIP_LINES: readonly string[] = [];
