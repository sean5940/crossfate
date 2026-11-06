/**
 * 그해 값이 필요한 문장.
 *
 * 올해 운세 한 줄(`thisYearLine`)에 기준 시각을 필수 인자로 이어 준다.
 * 해는 `computeAll` 이 `kstYear(referenceTime)` 로 읽으므로 실행기의 시간대에 기대지 않는다.
 */

import { computeAll, type BirthInput } from "@crossfate/engines";

import { thisYearLine } from "./fortune";
import type { NarrateLocale } from "./timing";

export function yearFortuneText(
  input: BirthInput,
  locale: NarrateLocale,
  referenceTime: Date,
): string {
  return thisYearLine(computeAll(input, referenceTime), locale);
}
