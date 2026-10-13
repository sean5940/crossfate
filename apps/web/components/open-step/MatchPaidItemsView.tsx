/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 props 를 아직 읽지 않는다. 구현 task 가 유료 항목을 그리게 만들면서 이 줄을 지운다. */
/**
 * 궁합 유료 항목(점수·카드·조언)을 그리는 컴포넌트다 (ADR-0001 6절 `MatchPaidItemsView`).
 *
 * 지금은 스텁이라 아무것도 그리지 않는다(빈 Fragment). 훅이 없는 표시 컴포넌트로 만들 예정이다.
 * 항목마다 붙일 UX Key 는 `ux-key.ts` 의 `match_*` 값이다.
 */

import type { JSX } from "react";

import type { MatchPaidItems } from "@/server/open-step/report-content";

import type { MatchPaidItemsLabels } from "./messages";

export interface MatchPaidItemsViewProps {
  items: MatchPaidItems;
  labels: MatchPaidItemsLabels;
}

export function MatchPaidItemsView(props: MatchPaidItemsViewProps): JSX.Element {
  return <></>;
}
