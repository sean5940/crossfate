/**
 * 쪽지 한 장의 내용을 고른다 (ADR-0069 6절).
 *
 * 지금은 스텁이다. 난수를 쓰지 않고 늘 같은 첫 칸을 돌려준다. 확률표와 문구 풀로 고르는 일은 뒤 task 가 채운다.
 * 기존 원통 뽑기(`random.ts` 의 `drawOutcome`)는 그대로 둔다.
 */

import { OMIKUJI_FORTUNE_ITEMS, OMIKUJI_SLIP_POOL_KO, type OmikujiSlipGrade, type OmikujiSlipPool } from "@/content/omikuji/slips.ko";

import type { RandomSource } from "./random";

/** 막대 번호의 상한. 번호는 1부터 이 값까지다(이관 0013 의 check 와 같다). */
export const STICK_NO_MAX = 100;

export interface SlipOutcome {
  grade: OmikujiSlipGrade;
  stickNo: number;
  poemNo: number;
  artNo: number;
  /** 항목 여덟 개의 문구 번호. `OMIKUJI_FORTUNE_ITEMS` 순서이고 1부터 센다. */
  itemLines: readonly number[];
}

/** 스텁: 첫 등급과 1번 칸을 돌려준다. */
export function drawSlipOutcome(_random: RandomSource, _pool: OmikujiSlipPool = OMIKUJI_SLIP_POOL_KO): SlipOutcome {
  return {
    grade: "daikichi",
    stickNo: 1,
    poemNo: 1,
    artNo: 1,
    itemLines: OMIKUJI_FORTUNE_ITEMS.map(() => 1),
  };
}
