/**
 * 궁합 페이지 이번 주 운세 영역의 스텁이다 (ADR-0006 6절 `WeekArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 상세 자리와 지난 주 목록은 페이지가 이 뒤에 둔다.
 */

import type { MatchWeekView } from "@/server/fortune-calendar/match-week-view";

import type { WeekAreaMessages } from "./messages";

export interface WeekAreaProps {
  view: MatchWeekView;
  messages: WeekAreaMessages;
}

export function WeekArea(_props: WeekAreaProps) {
  return <div />;
}
