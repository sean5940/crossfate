"use client";

/**
 * 불태우기 연출 무대다 (ADR-0041 2.6·6절, UX-omikuji-draw-i2-02). TASK-3 이 연출과 재 상태 전환을 채운다.
 * 상수는 실제 값이다. 본체는 지금 `children` 을 그대로 그린다.
 */

import type { JSX, ReactNode } from "react";

import type { OmikujiGrade } from "@/server/omikuji/grades";

export const OMIKUJI_BURN_DURATION_MS = 2400;
export const OMIKUJI_BURN_EASING = "cubic-bezier(0.4, 0, 0.6, 1)";

export function OmikujiBurnStage(props: {
  grade: OmikujiGrade;
  burnedView: JSX.Element;
  children: ReactNode;
  matchMedia?: (query: string) => MediaQueryList;
}): JSX.Element {
  return <>{props.children}</>;
}
