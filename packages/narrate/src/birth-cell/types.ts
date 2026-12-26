/** 태어난 날의 글. `prefix` 는 이름 앞말, `sentence` 는 핵심 글의 첫 부분이다. */
export type DateProfile = { prefix: string; sentence: string };

/** 띠의 글. `suffix` 는 이름 뒷말, `sentence` 는 핵심 글의 가운데 부분이다. */
export type DdiProfile = { suffix: string; sentence: string };

/** 한 언어의 자기 칸 자료. 날짜·띠·잇는 글을 엮는 틀까지 담아 어순이 다른 언어도 같은 셈으로 엮는다. */
export type BirthCellPack = {
  /** 이름 틀. `{date}` 는 앞말, `{ddi}` 는 뒷말 자리다. */
  name: string;
  /** 핵심 글 세 부분 사이에 넣는 글. */
  join: string;
  /** 태어난 날과 띠만으로 정했다는 문장. */
  basis: string;
  /** 띠가 바뀌는 날 무렵에 태어난 사람에게만 붙는 띠 기준 문장. */
  yearTurn: string;
  /** `yearTurn` 을 붙이는 태어난 달. 없으면 1월·2월이다. */
  yearTurnMonths?: readonly number[];
  /** 달마다 하나(1월부터). 날짜 앞말 대신 들어가는 계절 말이다. 한 값이 세 달 이상을 맡는다. */
  seasons: readonly string[];
  /** 계절 이름은 태어난 계절과 띠로만 지었다는 문장. */
  shortBasis: string;
  /** 윤년 달력 차례의 366개. */
  dates: readonly DateProfile[];
  /** 자부터 해까지 열두 개. */
  ddis: readonly DdiProfile[];
  /** `[월 - 1][띠 지지]` 로 찾는다. */
  bridges: readonly (readonly string[])[];
};
