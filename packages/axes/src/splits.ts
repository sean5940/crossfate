/**
 * 결과 화면 유형 이름의 앞말을 붙일지 정하는 갈림 수(ADR-0026 2.11).
 *
 * 출생 입력만으로 나온 판정의 체계 사이 갈림을 센다. 기준 시각 인자가 없어서
 * 올해 값(세운·개인년·지금 대운)으로 정해지는 판정은 세지 않는다.
 */

import type { BirthInput } from "@crossfate/engines";

/**
 * 출생 입력 하나의 갈림 수.
 *
 * 지금은 스텁이라 늘 0 을 돌려준다. 셈은 다음 구현 task 가 채운다.
 */
export function splitCountOf(_input: BirthInput): number {
  return 0;
}
