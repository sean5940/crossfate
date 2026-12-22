/**
 * 신년운세가 쓰는 음양력 표와 변환(ADR-0072 2절 1).
 *
 * `../lunar` 의 변환은 없는 음력 달에서 던지고, 날 수를 넘긴 날은 검사 없이 다음 날로
 * 넘긴다. 여기 함수는 둘 다 null 을 돌려준다. 이름이 같아 패키지 진입점은 이 파일의 두
 * 변환을 내보내지 않는다. `newyear/` 는 이 경로에서 읽는다.
 *
 * 지금은 표가 비어 있고 함수는 모두 null 을 돌려준다.
 */

import type { LunarDate, SolarDate } from "../lunar";

export type { LunarDate, SolarDate } from "../lunar";

/** 지원하는 해. 양 끝을 포함한다. */
export const SUPPORTED_YEAR_RANGE: { readonly min: 1940; readonly max: 2030 } = { min: 1940, max: 2030 };

/** 음력 한 달. `start` 는 그달 1일의 양력 날짜다. */
export type LunarMonthInfo = { month: number; leap: boolean; days: 29 | 30; start: SolarDate };

/** 음력 해마다 달을 차례로 담는다. 윤달은 같은 번호의 평달 바로 뒤에 온다. */
export const LUNAR_YEAR_TABLE: Readonly<Record<number, readonly LunarMonthInfo[]>> = {};

/** 양력 날짜를 음력으로 바꾼다. 없는 날이거나 지원하는 해 밖이면 null 이다. */
export function solarToLunar(_date: SolarDate): LunarDate | null {
  return null;
}

/** 음력 날짜를 양력으로 바꾼다. 없는 날이거나 지원하는 해 밖이면 null 이다. */
export function lunarToSolar(_date: LunarDate): SolarDate | null {
  return null;
}

/** 음력 달의 날 수. 그해에 없는 달이면 null 이다. */
export function lunarMonthDays(_year: number, _month: number, _leap: boolean): 29 | 30 | null {
  return null;
}
