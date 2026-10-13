/**
 * 궁합 유료 항목 포트다 (ADR-0001 6절 `MatchPaidItems`·`MatchPaidItemsSource`). 시험이 이 모듈을 대역으로 바꾸는 지점이다.
 *
 * 지금은 스텁이라 어느 궁합이든 null(유료 항목 없음)을 돌려준다.
 * 점수·카드·조언을 만드는 계산은 구현 task 가 채우고, `report-content.ts` 의 `loadMatchPaidItems` 가 이 포트를 부르게 연결한다.
 */

import "server-only";

export interface MatchCard {
  kind: "strength" | "friction";
  text: string;
}

export interface MatchPaidItems {
  score: number;
  cards: MatchCard[];
  advice: string;
}

export interface MatchPaidItemsSource {
  /** 그 궁합의 유료 항목을 돌려준다. 궁합이 없으면 null 이다. */
  items(subjectId: string): Promise<MatchPaidItems | null>;
}

export function getMatchPaidItemsSource(): MatchPaidItemsSource {
  return { items: async () => null };
}
