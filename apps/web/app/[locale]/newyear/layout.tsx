import type { ReactNode } from "react";

/** 신년 화면을 감싸는 틀이다(ADR-0077 6절). 판의 색·글꼴·낙관 움직임 CSS 는 아직 넣지 않았다. */
export default function NewyearLayout({ children }: { children: ReactNode }) {
  return <div data-kr-theme="">{children}</div>;
}
