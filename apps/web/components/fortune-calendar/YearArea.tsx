/**
 * 결과 페이지 올해 운세 영역의 스텁이다 (ADR-0006 6절 `YearArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다.
 */

import type { ResultYearView } from "@/server/fortune-calendar/result-year-view";

import type { YearAreaMessages } from "./messages";

export interface YearAreaProps {
  view: ResultYearView;
  messages: YearAreaMessages;
}

export function YearArea(_props: YearAreaProps) {
  return <div />;
}
