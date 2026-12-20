/**
 * 시험용 시드 난수다 (ADR-0069 6절). 운영 코드는 이 모듈을 부르지 않는다.
 * 예전에는 `server/omikuji/random.ts` 에 있었다. 운영 묶음에 시험 난수가 섞이지 않게 여기로 옮겼다.
 */

import type { RandomSource } from "@/server/omikuji/random";

/** 32비트 xorshift. 상태가 0 이면 0 만 내므로 시드 0 은 고정된 홀수 상태로 시작한다. */
export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0 || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state;
  };
}
