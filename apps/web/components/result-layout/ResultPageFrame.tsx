import type { JSX, ReactNode } from "react";

import type { ResultBodyLayout } from "./layout";

export interface ResultPageFrameProps {
  layout: ResultBodyLayout;
  header: ReactNode;
  children: ReactNode;
  pageEnd: ReactNode;
  /**
   * 뿌리에 달 `data-ux-key` 다(ADR-0054 2.3). 결과 페이지는 `RESULT_LAYOUT_UX_KEY` 를 넘기고 불러오는 중 표시는 넘기지 않는다.
   * 지금은 칸만 받고 그리지 않는다. 뿌리에 다는 일은 TASK-2 가 한다.
   */
  uxKey?: string;
}

/**
 * 결과 페이지의 틀이다(UXDR-0043). 머리줄·본문·페이지 끝을 차례로 담는다.
 * 폭 규칙은 globals.css 의 `.result-frame` 에 있고 뿌리의 `data-result-layout` 값에 따라 갈린다.
 * 틀이 더하는 요소는 뿌리와 `data-result-part` 셋뿐이다. 접힘 밖 덩어리 수를 세는 인수 시험이 이 요소 수에 기댄다.
 */
export function ResultPageFrame({ layout, header, children, pageEnd }: ResultPageFrameProps): JSX.Element {
  return (
    <div className="result-frame" data-result-layout={layout}>
      <div data-result-part="header">{header}</div>
      <div data-result-part="body">{children}</div>
      <div data-result-part="page_end" className="result-page-end">
        {pageEnd}
      </div>
    </div>
  );
}
