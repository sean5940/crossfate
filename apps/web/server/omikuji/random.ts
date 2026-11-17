/**
 * 뽑기 난수다 (ADR-0035 2.5·6절). 순수 모듈이다.
 *
 * 난수는 0 이상 2^32 미만 정수를 내는 함수 하나로 받는다. 운영은 Web Crypto, 시험은 시드 난수를 넘긴다.
 * `drawOutcome` 은 TASK-1 이 채운다. 지금은 타입이 허용하는 중립값을 돌려준다.
 */

import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";

import type { OmikujiGrade } from "./grades";

export type RandomSource = () => number;

const RANGE = 2 ** 32;

export const cryptoRandom: RandomSource = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;

/** 32비트 xorshift. 시험용이다. 상태가 0 이면 0 만 내므로 시드 0 은 고정된 홀수 상태로 시작한다. */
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

/**
 * 0 이상 n 미만 정수. `2^32 − (2^32 mod n)` 이상 값은 버리고 다시 뽑는다.
 * 그대로 나머지를 취하면 앞쪽 값이 조금 더 자주 나온다.
 */
export function uniformInt(random: RandomSource, n: number): number {
  // n 이 1 미만이거나 정수가 아니면 받을 값이 없어 끝없이 돈다. 뽑을 글이 0편인 풀 같은 잘못된 호출을 바로 드러낸다.
  if (!Number.isInteger(n) || n < 1 || n > RANGE) throw new RangeError(`uniformInt: n 은 1 이상 2^32 이하 정수여야 한다 (${n})`);
  const limit = RANGE - (RANGE % n);
  for (;;) {
    const value = random();
    if (value < limit) return value % n;
  }
}

export interface DrawOutcome {
  grade: OmikujiGrade;
  verseNo: number;
}

export function drawOutcome(
  random: RandomSource = cryptoRandom,
  pool: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>> = OMIKUJI_VERSES_KO,
): DrawOutcome {
  void random;
  void pool;
  return { grade: "botong", verseNo: 0 };
}
