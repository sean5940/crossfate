/**
 * 쪽지 한 장의 내용을 고른다 (ADR-0069 2.3·6절).
 *
 * 난수는 넘겨받은 `RandomSource` 하나만 쓰고 모두 거절 표본 `uniformInt` 로 뽑는다.
 * 순서는 등급 → 막대 번호 → 시조 → 그림 → 항목 여덟이다. 등급은 확률표(만분율) 위에서 고르고
 * 막대 번호는 등급과 따로 1부터 `STICK_NO_MAX` 사이에서 고른다. 시조·그림·항목 문구 번호는 그 등급 목록 길이로 각각 고른다.
 * 기존 원통 뽑기(`random.ts` 의 `drawOutcome`)는 옛 기록 시험이 쓰므로 그대로 둔다.
 */

import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_SLIP_GRADES,
  OMIKUJI_SLIP_GRADE_WEIGHTS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiSlipGrade,
  type OmikujiSlipPool,
} from "@/content/omikuji/slips.ko";
import {
  OMIKUJI_EXTRA_ITEMS_V2,
  OMIKUJI_SLIP_POOL_KO_V2,
  type OmikujiFortuneItemV2,
  type OmikujiSlipPoolV2,
} from "@/content/omikuji/slips-v2.ko";

import { uniformInt, type RandomSource } from "./random";

/** 막대 번호의 상한. 번호는 1부터 이 값까지다(이관 0013 의 check 와 같다). */
export const STICK_NO_MAX = 100;

/** 쪽지 확률표의 합이다. 만분율이라 10000 이다. */
export const OMIKUJI_SLIP_WEIGHT_TOTAL = 10000;

export interface SlipOutcome {
  grade: OmikujiSlipGrade;
  stickNo: number;
  poemNo: number;
  artNo: number;
  /** 항목 여덟 개의 문구 번호. `OMIKUJI_FORTUNE_ITEMS` 순서이고 1부터 센다. */
  itemLines: readonly number[];
}

/**
 * roll(0 이상 10000 미만 정수)이 속한 누적 구간의 등급을 낸다.
 * 등급 순서는 `OMIKUJI_SLIP_GRADES` 이고 각 구간은 [앞 등급까지의 합, 자기까지의 합) 이다.
 */
export function slipGradeForRoll(roll: number): OmikujiSlipGrade {
  if (!Number.isInteger(roll) || roll < 0 || roll >= OMIKUJI_SLIP_WEIGHT_TOTAL) {
    throw new RangeError(`slipGradeForRoll: roll 은 0 이상 ${OMIKUJI_SLIP_WEIGHT_TOTAL} 미만 정수여야 한다 (${roll})`);
  }
  let upTo = 0;
  for (const grade of OMIKUJI_SLIP_GRADES) {
    upTo += OMIKUJI_SLIP_GRADE_WEIGHTS[grade];
    if (roll < upTo) return grade;
  }
  throw new RangeError(`slipGradeForRoll: 확률표 합이 ${OMIKUJI_SLIP_WEIGHT_TOTAL} 에 못 미친다 (${upTo})`);
}

export function drawSlipOutcome(random: RandomSource, pool: OmikujiSlipPool = OMIKUJI_SLIP_POOL_KO): SlipOutcome {
  const grade = slipGradeForRoll(uniformInt(random, OMIKUJI_SLIP_WEIGHT_TOTAL));
  const stickNo = uniformInt(random, STICK_NO_MAX) + 1;
  const poemNo = uniformInt(random, pool.poems[grade].length) + 1;
  const artNo = uniformInt(random, pool.art[grade].length) + 1;
  const itemLines = OMIKUJI_FORTUNE_ITEMS.map((item) => uniformInt(random, pool.lines[grade][item].length) + 1);
  return { grade, stickNo, poemNo, artNo, itemLines };
}

/** 문구 2판으로 뽑은 한 장이다(ADR-0075 6절). 1판 항목 여덟은 `itemLines` 에 그대로 두고 더한 항목만 따로 담는다. */
export interface SlipOutcomeV2 extends SlipOutcome {
  copyEdition: 2;
  /** 더한 항목의 문구 번호. `OMIKUJI_EXTRA_ITEMS_V2` 순서이고 1부터 센다. */
  extraItemLines: readonly number[];
}

/**
 * 새 뽑기가 쓰는 2판 발급이다(ADR-0075 2.2). 난수 차례는 등급 → 막대 → 시조 → 그림 → 1판 키 차례 여덟 항목 → 더한 항목 둘이다.
 * 시조와 줄 번호는 2판 칸 길이로 고르고 그림은 두 판이 함께 쓰는 1판 목록에서 고른다.
 */
export function drawSlipOutcomeV2(random: RandomSource, pool: OmikujiSlipPoolV2 = OMIKUJI_SLIP_POOL_KO_V2): SlipOutcomeV2 {
  const grade = slipGradeForRoll(uniformInt(random, OMIKUJI_SLIP_WEIGHT_TOTAL));
  const stickNo = uniformInt(random, STICK_NO_MAX) + 1;
  const poemNo = uniformInt(random, pool.poems[grade].length) + 1;
  const artNo = uniformInt(random, OMIKUJI_SLIP_POOL_KO.art[grade].length) + 1;
  const lineNo = (item: OmikujiFortuneItemV2): number => uniformInt(random, pool.lines[grade][item].length) + 1;
  const itemLines = OMIKUJI_FORTUNE_ITEMS.map(lineNo);
  const extraItemLines = OMIKUJI_EXTRA_ITEMS_V2.map(lineNo);
  return { grade, stickNo, poemNo, artNo, itemLines, copyEdition: 2, extraItemLines };
}
