/**
 * 결제 전 궁합 화면 본문 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. 유형 카드부터 끝 요소까지의 순서는 구현 task 가 채운다.
 */
import type { JSX } from "react";

export interface LockedMatchBodyProps {
  typeCards: JSX.Element;
  lockedScore: JSX.Element;
  yearLine: JSX.Element | null;
  paidSlot: JSX.Element;
  shareBox: JSX.Element;
  tail: JSX.Element;
}

export function LockedMatchBody(props: LockedMatchBodyProps): JSX.Element {
  void props;
  return <></>;
}
