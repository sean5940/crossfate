/**
 * 날짜 문자열을 받는 음력 변환과 손 없는 날 판정이다(Product ADR-0071 2절 1·6절).
 * 음력 계산은 기존 `lunar/index.ts` 에 이미 있어 새 표를 만들지 않는다. 이 파일은 그 계산을 감싸는 층이 된다.
 * 지금은 이름과 타입만 정한 스텁이라 함수가 고정값을 돌려준다.
 */

import type { DateKey, LunarDate } from "./types";

/** 변환을 약속하는 양력 범위(양 끝 포함). 시작일은 음력 1900년 1월 1일이다. */
export const LUNAR_TABLE_RANGE: { readonly from: DateKey; readonly to: DateKey } = {
  from: "1900-01-31",
  to: "2100-12-31",
};

/** 양력 날짜의 음력 날짜. 범위 밖이거나 없는 날짜면 null 이다. */
export function solarToLunar(date: DateKey): LunarDate | null {
  return null;
}

/** 손 없는 날(음력 날짜 끝자리가 9 또는 0)인지 본다. */
export function isSonFreeDay(lunar: LunarDate): boolean {
  return false;
}
