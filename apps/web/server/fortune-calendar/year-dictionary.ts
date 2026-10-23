/**
 * 올해 운세 문장 사전이다 (ADR-0005 6절 `year-dictionary.ts`).
 * 문장은 해요체로 쓰고 사람과 장면으로 쓴다. 사전 문장을 고치면 아직 열지 않은 해의 문장이 바뀐다.
 * 이미 연 해는 TASK-4 의 스냅숏이 지킨다.
 */

import type { TenGod } from "./calendar-math";

/** 사전 문장 안에서 해(연도)가 들어갈 자리다. 사전 항목을 꺼낼 때 그해 숫자로 바꾼다. */
export const YEAR_PLACEHOLDER = "{year}";

/** 그해 천간과 내 일간의 관계마다 하나씩이다. 모든 올해 운세 문장이 이 문장으로 시작한다. */
const YEAR_FORTUNE_GOD_CLAUSES: Readonly<Record<TenGod, string>> = {
  bigyeon: "나와 결이 닮은 사람들 사이에서 마음이 편해지는 해예요.",
  geopjae: "가까운 사람과 부딪히다가 오히려 서로를 알게 되는 해예요.",
  siksin: "하고 싶은 일을 꺼내 놓을수록 즐거워지는 해예요.",
  sanggwan: "하고 싶은 말을 숨기지 않아서 눈에 띄는 해예요.",
  pyeonjae: "새로운 사람과 일을 만나며 씀씀이가 커지는 해예요.",
  jeongjae: "꾸준히 모으고 지켜 온 것이 빛을 보는 해예요.",
  pyeongwan: "맡을 책임이 갑자기 늘어나는 해예요.",
  jeonggwan: "정해진 규칙 안에서 믿음을 얻는 해예요.",
  pyeonin: "낯선 분야를 배우고 싶어지는 해예요.",
  jeongin: "도와주는 어른이나 선배가 곁에 있는 해예요.",
};

/** 개인년 1~9 마다 하나씩이다. 십신 문장 뒤에 붙는다. */
const YEAR_FORTUNE_NUMBER_CLAUSES: readonly string[] = [
  "새로 시작할 일 하나를 정해 두면 좋아요.",
  "서두르지 않고 사람들과 보조를 맞추는 편이 잘 맞아요.",
  "사람을 만나 이야기하는 자리가 부쩍 늘어요.",
  "생활 습관을 차근차근 다져 가기에 알맞아요.",
  "예상하지 못한 변화가 찾아와 계획을 바꾸게 돼요.",
  "가족과 가까운 사람을 챙길 일이 많아져요.",
  "혼자 생각하고 정리하는 시간이 꼭 필요해요.",
  "해 온 일의 성과가 눈에 보이게 쌓여 가요.",
  "한 해를 닫으며 미뤄 둔 매듭을 짓게 돼요.",
];

function buildYearFortuneLines(): Readonly<Record<TenGod, readonly string[]>> {
  const lines = {} as Record<TenGod, readonly string[]>;
  for (const god of Object.keys(YEAR_FORTUNE_GOD_CLAUSES) as TenGod[]) {
    lines[god] = YEAR_FORTUNE_NUMBER_CLAUSES.map(
      (numberClause) => `${YEAR_PLACEHOLDER}년은 ${YEAR_FORTUNE_GOD_CLAUSES[god]} ${numberClause}`,
    );
  }
  return lines;
}

/** 십신 열 가지마다 개인년 1~9 에 해당하는 아홉 문장이다. 모두 `{year}년은 ` 으로 시작한다. */
export const YEAR_FORTUNE_LINES: Readonly<Record<TenGod, readonly string[]>> = buildYearFortuneLines();

export const YEAR_MATCH_LINES: readonly string[] = [];

export const WORK_YEAR_LINES: readonly string[] = [];

/** `WORK_YEAR_LINES` 와 같은 문자열이 없다. */
export const WORK_TIP_LINES: readonly string[] = [];
