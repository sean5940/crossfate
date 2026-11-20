/**
 * roll 로 단계를 고르는 시험 도우미다. `apps/web/test-support/` 는 qa 소유 경로가 아니라서
 * 이 에픽 시험 폴더 안에 둔다.
 */

import type { OmikujiGrade } from "@/server/omikuji/grades";
import type { RandomSource } from "@/server/omikuji/random";

/**
 * 단계별 roll 구간 `[시작, 끝)` 이다(십만분율, ADR-0047). 구현 가중치가 아니라 이 파일 안의 독립 표라서
 * 구현이 표를 잘못 바꿔도 이 값은 그대로 남는다.
 */
const ROLL_RANGE: Readonly<Record<OmikujiGrade, readonly [number, number]>> = {
  daeun: [0, 3750],
  jungun: [3750, 9375],
  soun: [9375, 18750],
  botong: [18750, 30000],
  sohyung: [30000, 72000],
  junghyung: [72000, 93000],
  daehyung: [93000, 100000],
};

/** 그 단계 구간의 가운데 정수 roll 이다. */
export function rollFor(grade: OmikujiGrade): number {
  const [low, high] = ROLL_RANGE[grade];
  return Math.floor((low + high) / 2);
}

/**
 * 첫 호출은 `roll`, 이후 호출은 `verseRoll` 을 내는 난수원이다. `uniformInt` 가 raw 를 n 으로 나눈 나머지라
 * raw 가 n 보다 작으면 그 값이 그대로 나온다. 첫 호출은 단계 roll 이고 이후 호출은 시조 고르기다.
 */
export function randomForRoll(roll: number, verseRoll = 0): RandomSource {
  let calls = 0;
  return () => (calls++ === 0 ? roll : verseRoll);
}
