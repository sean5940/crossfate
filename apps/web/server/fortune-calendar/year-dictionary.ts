/**
 * 올해 운세 문장 사전이다 (ADR-0005 6절 `year-dictionary.ts`).
 * 문장은 해요체로 쓰고 사람과 장면으로 쓴다. 사전 문장을 고치면 아직 열지 않은 해의 문장이 바뀐다.
 * 이미 연 해는 TASK-4 의 스냅숏이 지킨다.
 */

import type { TenGod, TenGodGroup } from "./calendar-math";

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

/**
 * 올해 상세 「올해의 큰 흐름」 앞부분이다. 십신 열 가지마다 한 문장이다.
 * 올해 상세 문장은 연속한 두 해에 겹치지 않는다. 한 사람의 연속한 두 해는 십신이 서로 다르므로 이 사전의 두 문장은 겹치지 않는다.
 */
export const YEAR_FLOW_GOD_LINES: Readonly<Record<TenGod, string>> = {
  bigyeon: "올해는 취향과 속도가 비슷한 사람들 곁에서 마음이 놓여요.",
  geopjae: "올해는 가까운 사람과 같은 것을 두고 다투다가 서로의 속마음을 알게 돼요.",
  siksin: "올해는 좋아하는 일을 꾸준히 이어 갈수록 하루하루가 즐거워져요.",
  sanggwan: "올해는 하고 싶은 말을 솔직하게 꺼내는 일이 많아요.",
  pyeonjae: "올해는 새로운 만남과 제안이 잇따라 들어와요.",
  jeongjae: "올해는 아끼고 모은 것이 차분히 불어나는 모습을 보게 돼요.",
  pyeongwan: "올해는 어깨가 무거워지는 책임을 맡을 일이 생겨요.",
  jeonggwan: "올해는 약속과 규칙을 잘 지켜서 믿음을 얻어요.",
  pyeonin: "올해는 해 보지 않은 분야에 호기심이 생겨 책이나 강의를 찾게 돼요.",
  jeongin: "올해는 믿고 기댈 만한 어른의 조언이 큰 도움이 돼요.",
};

/** 「올해의 큰 흐름」 뒷부분이다. 개인년 1~9 마다 한 문장이다. */
export const YEAR_FLOW_NUMBER_LINES: readonly string[] = [
  "초반에 마음먹은 일 하나가 한 해를 끌고 가요.",
  "혼자 앞서가기보다 곁에 있는 사람과 속도를 맞추면 일이 순조로워요.",
  "표현하고 나누는 기쁨이 커져서 모임이 많아져요.",
  "눈에 띄지 않아도 기초를 튼튼히 해 두면 나중에 편해져요.",
  "이사나 이직처럼 환경이 바뀔 만한 일이 생겨요.",
  "가족과 가까운 사람에게 쓰는 시간이 길어져요.",
  "겉으로 바쁘지 않아도 속으로 생각이 깊어지는 해예요.",
  "해 온 일의 결과가 숫자나 평가로 돌아와요.",
  "오래 붙들던 일 하나를 내려놓고 새 출발을 준비해요.",
];

/** 「달마다 흐름」 열두 줄이 쓰는 문장이다. 그 달의 개인월 수 1~9 마다 한 문장이고 앞에 `<월>월 ` 이 붙는다. */
export const YEAR_MONTH_LINES: readonly string[] = [
  "새로 시작할 일을 작게 꺼내 보기 좋은 달이에요.",
  "한 걸음 물러서서 사람들 이야기를 들어 주는 달이에요.",
  "약속이 늘어서 즐겁게 바쁜 달이에요.",
  "집이나 일터를 정돈하기에 알맞은 달이에요.",
  "계획에 없던 일이 생겨서 일정을 바꾸게 되는 달이에요.",
  "가까운 사람과 보낼 시간을 따로 챙기는 달이에요.",
  "혼자 조용히 쉬며 생각을 정리하기 좋은 달이에요.",
  "미뤄 둔 일을 끝내고 성과를 확인하는 달이에요.",
  "한 가지를 마무리하고 다음 일을 가볍게 그려 보는 달이에요.",
];

/** 「올해의 조언」 에서 `<해>년에는 ` 뒤에 붙는 문장이다. 그해 천간이 내 일간과 맺는 무리마다 한 문장이다. */
export const YEAR_ADVICE_LINES: Readonly<Record<TenGodGroup, string>> = {
  resource: "배우고 쉬는 시간을 일정에 먼저 넣어 두세요.",
  peer: "친구나 동료에게 먼저 연락해서 함께할 일을 만들어 보세요.",
  output: "머릿속에만 있던 생각을 글이나 말로 꺼내 보세요.",
  wealth: "큰 목표 하나보다 이번 달 안에 끝낼 일을 하나씩 정해 보세요.",
  officer: "맡은 일의 범위를 먼저 정하고 도움이 필요하면 일찍 말하세요.",
};

/** 무리 순서(`TEN_GOD_GROUP_ORDER`)대로 다섯 문장이다. 그해 천간이 그 사람의 일간과 맺는 무리에 대응한다. */
const MATCH_PERSON_CLAUSES: readonly [string, string, string, string, string] = [
  "배우고 쉬면서 마음을 채우는 시간이 늘어요.",
  "친구와 동료를 만나며 힘을 얻는 일이 많아져요.",
  "하고 싶은 말과 만들고 싶은 것이 많아져요.",
  "손에 잡히는 일을 하나씩 해내는 시간이 늘어요.",
  "맡은 일과 약속이 촘촘하게 이어져요.",
];

/** 두 사람의 개인년 수를 더해 한 자리로 줄인 값의 홀짝으로 고르는 마무리 둘이다. */
const MATCH_CLOSINGS: readonly [string, string] = [
  "서로 한 번 더 물어보고 움직이면 잘 맞아요.",
  "함께하는 시간을 미리 정해 두면 마음이 편해요.",
];

function buildMatchLines(): readonly string[] {
  const lines: string[] = [];
  for (const first of MATCH_PERSON_CLAUSES) {
    for (const second of MATCH_PERSON_CLAUSES) {
      for (const closing of MATCH_CLOSINGS) {
        lines.push(`${YEAR_PLACEHOLDER}년에는 앞에 적힌 분은 ${first} 뒤에 적힌 분은 ${second} ${closing}`);
      }
    }
  }
  return lines;
}

/** 쉰 문장이다. 순서는 (앞 사람 무리 × 5 + 뒤 사람 무리) × 2 + 마무리 번호다. 모두 `{year}년에는 ` 로 시작한다. */
export const YEAR_MATCH_LINES: readonly string[] = buildMatchLines();

/** 문장 둘을 무리 순서(`TEN_GOD_GROUP_ORDER`)로 곱하고 마무리 둘을 곱해 쉰 문장을 만든다. 순서는 (앞 무리 × 5 + 뒤 무리) × 2 + 마무리 번호다. */
function buildWorkLines(
  firsts: readonly string[],
  seconds: readonly string[],
  closings: readonly string[],
): readonly string[] {
  return firsts.flatMap((first) =>
    seconds.flatMap((second) => closings.map((closing) => `${first} ${second} ${closing}`)),
  );
}

/** 화면이 앞에 `<YYYY>년:` 을 붙이고 지난해 줄도 보이므로 "올해" 를 쓰지 않는다. */
const WORK_YEAR_VIEWER_CLAUSES: readonly string[] = [
  "나는 배우고 정리하는 쪽에 힘이 실려요.",
  "나는 사람들과 어울려 일할 때 힘이 나요.",
  "나는 아이디어를 말하고 만드는 일에 힘이 실려요.",
  "나는 눈앞의 일을 하나씩 끝낼 때 힘이 나요.",
  "나는 맡은 책임을 지는 쪽에 힘이 실려요.",
];

const WORK_YEAR_PEER_CLAUSES: readonly string[] = [
  "이 동료는 차분히 준비하고 챙겨 주는 쪽이에요.",
  "이 동료는 같이 부딪히며 의견을 나누는 쪽이에요.",
  "이 동료는 새 아이디어를 쏟아 내는 쪽이에요.",
  "이 동료는 일정과 결과를 꼼꼼히 챙기는 쪽이에요.",
  "이 동료는 기준과 마감을 중요하게 여기는 쪽이에요.",
];

const WORK_YEAR_CLOSINGS: readonly string[] = [
  "서로 맞춰 가면 일이 부드럽게 풀려요.",
  "서로 속도를 확인하면서 가면 편해요.",
];

/** 연도를 담지 않는다. 앞의 `<YYYY>년:` 머리는 화면 틀이 붙인다. 쉰 문장이다. */
export const WORK_YEAR_LINES: readonly string[] = buildWorkLines(
  WORK_YEAR_VIEWER_CLAUSES,
  WORK_YEAR_PEER_CLAUSES,
  WORK_YEAR_CLOSINGS,
);

const WORK_TIP_VIEWER_CLAUSES: readonly string[] = [
  "먼저 자료와 배경을 충분히 읽어 두세요.",
  "혼자 정하지 말고 먼저 의견을 물어보세요.",
  "아이디어를 말하기 전에 한 줄로 정리해 보세요.",
  "일의 순서와 마감을 먼저 적어서 보여 주세요.",
  "맡은 범위를 먼저 말해서 서로 기대를 맞춰 보세요.",
];

const WORK_TIP_PEER_CLAUSES: readonly string[] = [
  "동료가 준비할 시간이 필요하면 하루쯤 기다려 주세요.",
  "동료가 편하게 말하도록 회의 전에 가볍게 안부를 물어보세요.",
  "동료가 낸 아이디어는 먼저 끝까지 들어 보세요.",
  "동료가 정한 일정은 가능한 한 그대로 지켜 주세요.",
  "동료가 기준을 말하면 이유를 한 번 되물어 보세요.",
];

/** 지난해 요령도 다시 보이므로 "올해" 대신 "그해" 를 쓴다. */
const WORK_TIP_CLOSINGS: readonly string[] = [
  "그러면 그해 같이 일하기가 한결 수월해요.",
  "이렇게 하면 오해가 눈에 띄게 줄어요.",
];

/** `WORK_YEAR_LINES` 와 같은 문자열이 없다. 쉰 문장이다. */
export const WORK_TIP_LINES: readonly string[] = buildWorkLines(
  WORK_TIP_VIEWER_CLAUSES,
  WORK_TIP_PEER_CLAUSES,
  WORK_TIP_CLOSINGS,
);
