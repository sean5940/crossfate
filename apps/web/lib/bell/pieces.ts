/** 종을 친 횟수와 자개 조각 수를 잇는 순수 모듈이다. */
import type { AppLocale } from "@/i18n/config";

/** 종에 붙는 자개 조각 수다. 횟수가 다른 언어도 조각은 같다. */
export const BELL_PIECES = 33;

/** 종이 다 차는 횟수다. 화면이 서울 보신각의 서른세 번을 말하는 언어는 33 이다. 일본어는 그 나라 제야의 종을 따라 108 이다. 베트남어는 아직 화면이 없다. */
export const BELL_GOAL: Readonly<Record<AppLocale, number>> = {
  ko: 33,
  en: 33,
  ja: 108,
  "zh-hant": 33,
  vi: 108,
  th: 33,
};

/** 여럿이 치는 종 하나에 한 사람이 칠 수 있는 횟수다. 전체의 11분의 1 안팎이라 열 명 남짓이 모여야 찬다. */
export const BELL_TURN: Readonly<Record<AppLocale, number>> = {
  ko: 3,
  en: 3,
  ja: 9,
  "zh-hant": 3,
  vi: 9,
  th: 3,
};

/** `strikes` 번 울린 종에 붙어 있는 조각 수다. 마지막 타종에 꼭 서른셋이 된다. */
export function piecesOf(strikes: number, goal: number): number {
  const n = Math.min(goal, Math.max(0, Math.floor(strikes)));
  return Math.floor((n * BELL_PIECES) / goal);
}

/** 주소의 `n`(넘겨받은 종이 울린 횟수)을 읽는다. 없거나 숫자가 아니면 0 이다. */
export function readPassedStrikes(value: string | readonly string[] | undefined, goal: number): number {
  if (typeof value !== "string" || !/^\d{1,3}$/.test(value)) return 0;
  return Math.min(goal, Number(value));
}
