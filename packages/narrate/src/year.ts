/**
 * 그해 값이 필요한 문장. 구현 전 스텁이다.
 *
 * 기존 `thisYearLine(readings, locale)`(fortune.ts)은 인자 꼴이 달라 그대로 둔다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { NarrateLocale } from "./timing";

export function yearFortuneText(
  _input: BirthInput,
  _locale: NarrateLocale,
  _referenceTime: Date,
): string {
  return "";
}
