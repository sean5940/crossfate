/**
 * 수비학 엔진.
 *
 * 네 체계 중 판정 근거가 가장 얕다. 수 하나가 성향 전반을 뜻하다 보니
 * 세분화된 축에서는 다른 체계만큼 말할 수 없고, 그런 축에서는 아예
 * 빠진다. 여기서는 그 수가 전통적으로 무엇을 뜻하는지만 낸다.
 */

import { parseBirth } from "../julian";
import { kstYear } from "../kst";
import type { BirthInput, SystemReading } from "../types";

/** 수의 성질. 판정 축 매핑이 읽는 수치다. */
export interface NumberTraits {
  /** 양수는 발산, 음수는 축적. */
  outward: number;
  /** 양수는 선제, 음수는 대응. */
  initiative: number;
  /** 양수는 이동, 음수는 정착. */
  mobility: number;
  /** 양수는 직설, 음수는 내재. */
  expressive: number;
  /** 양수는 변동 수입, 음수는 고정 수입 쪽. */
  variableIncome: number;
  /** 양수는 공격적 투자, 음수는 보수적. */
  risk: number;
  /** 양수는 독립, 음수는 조직. */
  independence: number;
}

export interface NumberMeaning {
  n: number;
  ko: string;
  keyword: string;
  traits: NumberTraits;
}

export const NUMBER_MEANINGS: Record<number, NumberMeaning> = {
  1: {
    n: 1, ko: "개척자", keyword: "먼저 나서는 사람",
    traits: { outward: 2, initiative: 2, mobility: 1, expressive: 2, variableIncome: 1, risk: 2, independence: 2 },
  },
  2: {
    n: 2, ko: "조율자", keyword: "사이를 잇는 사람",
    traits: { outward: -1, initiative: -2, mobility: -1, expressive: -1, variableIncome: -1, risk: -2, independence: -2 },
  },
  3: {
    n: 3, ko: "표현자", keyword: "말과 재미로 사는 사람",
    traits: { outward: 2, initiative: 1, mobility: 2, expressive: 2, variableIncome: 2, risk: 1, independence: 1 },
  },
  4: {
    n: 4, ko: "축조자", keyword: "쌓아 올리는 사람",
    traits: { outward: -1, initiative: 0, mobility: -2, expressive: -1, variableIncome: -2, risk: -2, independence: -1 },
  },
  5: {
    n: 5, ko: "탐험가", keyword: "묶이면 못 견디는 사람",
    traits: { outward: 2, initiative: 2, mobility: 2, expressive: 1, variableIncome: 2, risk: 2, independence: 2 },
  },
  6: {
    n: 6, ko: "돌보는 이", keyword: "책임을 떠안는 사람",
    traits: { outward: 0, initiative: -1, mobility: -1, expressive: 1, variableIncome: -1, risk: -1, independence: -2 },
  },
  7: {
    n: 7, ko: "탐구자", keyword: "혼자 파고드는 사람",
    traits: { outward: -2, initiative: -1, mobility: 0, expressive: -2, variableIncome: 0, risk: -1, independence: 2 },
  },
  8: {
    n: 8, ko: "경영자", keyword: "판을 쥐려는 사람",
    traits: { outward: 1, initiative: 2, mobility: 0, expressive: 0, variableIncome: 1, risk: 2, independence: 1 },
  },
  9: {
    n: 9, ko: "완성자", keyword: "크게 보고 놓아주는 사람",
    traits: { outward: 1, initiative: 0, mobility: 1, expressive: 1, variableIncome: 0, risk: 0, independence: 0 },
  },
  11: {
    n: 11, ko: "직관자", keyword: "먼저 알아채는 사람",
    traits: { outward: 0, initiative: 0, mobility: 1, expressive: -1, variableIncome: 1, risk: 0, independence: 1 },
  },
  22: {
    n: 22, ko: "설계자", keyword: "큰 것을 실제로 세우는 사람",
    traits: { outward: 0, initiative: 1, mobility: -1, expressive: -1, variableIncome: -1, risk: 0, independence: 0 },
  },
  33: {
    n: 33, ko: "봉사자", keyword: "남을 위해 쓰는 사람",
    traits: { outward: 1, initiative: -1, mobility: 0, expressive: 1, variableIncome: -1, risk: -1, independence: -1 },
  },
};

/** 마스터 넘버는 한 자리로 줄이지 않는다. */
const MASTER_NUMBERS = new Set([11, 22, 33]);

/** 자릿수를 반복해서 더한다. 11, 22, 33에서는 멈춘다. */
export function reduceNumber(value: number): number {
  let n = Math.abs(value);
  while (n > 9 && !MASTER_NUMBERS.has(n)) {
    n = String(n)
      .split("")
      .reduce((sum, ch) => sum + Number(ch), 0);
  }
  return n;
}

/** 한 자리(1~9)가 될 때까지 자릿수를 더한다. 마스터 넘버도 줄인다. */
function reduceToDigit(value: number): number {
  let n = Math.abs(value);
  while (n > 9) {
    n = String(n)
      .split("")
      .reduce((sum, ch) => sum + Number(ch), 0);
  }
  return n;
}

/**
 * 생애 주기 수. 첫 주기는 생월, 둘째는 생일, 셋째는 생년을 한 자리로 줄인 수다.
 * 기준 시각을 읽지 않으며 마스터 넘버를 두지 않는다.
 */
export function lifeCycleNumbers(
  year: number,
  month: number,
  day: number,
): [number, number, number] {
  return [reduceToDigit(month), reduceToDigit(day), reduceToDigit(year)];
}

export interface NumerologyRaw {
  /** 생년월일 전체를 더해 줄인 수. 인생 방향을 뜻한다. */
  lifePath: NumberMeaning;
  /** 태어난 날짜만 줄인 수. 타고난 재능을 뜻한다. */
  birthday: NumberMeaning;
  /** 생애 주기 수 셋(생월·생일·생년). 시기 축이 본다. */
  lifeCycles: [number, number, number];
  /** 올해의 개인년. 시기 축이 본다. */
  personalYear: { year: number; number: NumberMeaning };
}

/** 출생 정보만으로 정해지는 수비학 값. 개인년은 기준 시각이 있어야 해서 뺀다. */
export type NumerologyBirthRaw = Omit<NumerologyRaw, "personalYear">;

/** 기준 시각을 읽지 않는 수비학 값. 개인년은 `computeNumerology` 가 더한다. */
export function computeNumerologyBirth(
  input: BirthInput,
): SystemReading<NumerologyBirthRaw> {
  const { year, month, day } = parseBirth(input);

  const digitsSum = `${year}${month}${day}`
    .split("")
    .reduce((sum, ch) => sum + Number(ch), 0);

  const lifePathN = reduceNumber(digitsSum);
  const birthdayN = reduceNumber(day);

  const raw: NumerologyBirthRaw = {
    lifePath: NUMBER_MEANINGS[lifePathN] ?? NUMBER_MEANINGS[9]!,
    birthday: NUMBER_MEANINGS[birthdayN] ?? NUMBER_MEANINGS[9]!,
    lifeCycles: lifeCycleNumbers(year, month, day),
  };

  return {
    system: "numerology",
    raw,
    summary: `생명수 ${raw.lifePath.n} ${raw.lifePath.ko} · 재능수 ${raw.birthday.n}`,
  };
}

export function computeNumerology(
  input: BirthInput,
  now: Date,
): SystemReading<NumerologyRaw> {
  const birth = computeNumerologyBirth(input);
  const { month, day } = parseBirth(input);

  const thisYear = kstYear(now);
  const personalYearN = reduceNumber(
    reduceNumber(month) + reduceNumber(day) + reduceNumber(thisYear),
  );

  const raw: NumerologyRaw = {
    ...birth.raw,
    personalYear: {
      year: thisYear,
      number: NUMBER_MEANINGS[personalYearN] ?? NUMBER_MEANINGS[9]!,
    },
  };

  return { system: "numerology", raw, summary: birth.summary };
}
