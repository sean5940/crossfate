/**
 * 열린 기간 상세 본문 표시의 스텁이다 (ADR-0006 6절 `DeepBody`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다.
 */

import type { PeriodDeepBody } from "@/server/fortune-calendar/deep-content";

export interface DeepBodyProps {
  body: PeriodDeepBody;
  focusFirst?: boolean;
}

export function DeepBody(_props: DeepBodyProps) {
  return <div />;
}
