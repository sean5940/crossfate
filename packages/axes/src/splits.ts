/**
 * 결과 화면 유형 이름의 앞말을 붙일지 정하는 갈림 수(ADR-0026 2.11).
 *
 * 출생 입력만으로 나온 판정의 체계 사이 갈림을 센다. 기준 시각 인자가 없어서
 * 올해 값(세운·개인년·지금 대운)으로 정해지는 판정은 세지 않는다.
 * 읽기는 유형 키를 정하는 `computeAxes` 와 같은 출생 읽기(`computeBirthReadings`)다.
 *
 * `crossRead` 가 `index.ts` 에 있어 이 파일과 `index.ts` 가 서로를 가져온다. `crossRead` 는
 * 함수를 부를 때만 읽으므로 진입이 `@crossfate/axes`(`index.ts`)이면 평가 순서와 상관없다.
 * 이 파일을 경로로 직접 가져오지 않는다.
 */

import { computeBirthReadings, type BirthInput } from "@crossfate/engines";

import { crossRead } from "./index";

/** 출생 입력 하나의 갈림 수. 같은 출생 입력이면 언제 불러도 같다. */
export function splitCountOf(input: BirthInput): number {
  return crossRead(computeBirthReadings(input)).splits.length;
}
