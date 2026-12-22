/**
 * 날짜 문자열을 받는 음력 변환과 손 없는 날 판정이다(Product ADR-0071 2절 1·6절).
 * 음력 계산은 기존 `lunar/index.ts` 에 이미 있어 새 표를 만들지 않고 그 계산을 감싼다.
 */

import { readDate } from "../manse/types";
import { solarToLunar as computeLunar } from "./index";
import type { DateKey, LunarDate } from "./types";

/** 변환을 약속하는 양력 범위(양 끝 포함). 시작일은 음력 1900년 1월 1일이다. */
export const LUNAR_TABLE_RANGE: { readonly from: DateKey; readonly to: DateKey } = {
  from: "1900-01-31",
  to: "2100-12-31",
};

/**
 * 날짜마다 계산한 음력. 기존 계산은 하루를 바꿀 때마다 한두 해의 음력 달을 새로 짜서 느리다.
 * 값이 늘 같아 담아 두어도 결과가 달라지지 않는다.
 */
const computed = new Map<DateKey, LunarDate>();

/** 양력 날짜의 음력 날짜. 범위 밖이거나 없는 날짜면 null 이다. */
export function solarToLunar(date: DateKey): LunarDate | null {
  let lunar = computed.get(date);
  if (!lunar) {
    const read = readDate(date);
    if (!read.ok || date < LUNAR_TABLE_RANGE.from || date > LUNAR_TABLE_RANGE.to) return null;
    try {
      lunar = computeLunar(read.solar);
    } catch {
      return null;
    }
    computed.set(date, lunar);
  }
  // 받은 쪽이 고쳐도 담아 둔 값은 그대로 남게 사본을 준다.
  return { ...lunar };
}

/** 손 없는 날(음력 날짜 끝자리가 9 또는 0)인지 본다. */
export function isSonFreeDay(lunar: LunarDate): boolean {
  const lastDigit = lunar.day % 10;
  return lastDigit === 9 || lastDigit === 0;
}
