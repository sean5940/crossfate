"use client";

/**
 * 결제 확인 문구의 스텁이다 (ADR-0006 6절 `PaidNotice`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때는 Key `paid_notice`·`role="status"` 로 그리고, 그린 뒤 `history.replaceState` 로 주소의 `paid` 인자만 걷는다.
 */

export interface PaidNoticeProps {
  screen: "01" | "03" | "07" | "09";
  text: string;
}

export function PaidNotice(_props: PaidNoticeProps) {
  return <div />;
}
