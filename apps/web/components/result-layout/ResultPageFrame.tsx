import type { JSX, ReactNode } from "react";

import type { ResultBodyLayout } from "./layout";

export interface ResultPageFrameProps {
  layout: ResultBodyLayout;
  header: ReactNode;
  children: ReactNode;
  pageEnd: ReactNode;
}

/** 스텁이다. 틀 마크업·속성·클래스는 뒤 task 가 채운다. 지금은 세 덩어리를 차례로 내보내기만 한다. */
export function ResultPageFrame({ header, children, pageEnd }: ResultPageFrameProps): JSX.Element {
  return (
    <>
      {header}
      {children}
      {pageEnd}
    </>
  );
}
