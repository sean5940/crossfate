"use client";

/**
 * 뽑기 링크 공유 상자다 (ADR-0035 6절, UX-omikuji-draw-02). TASK-3 이 그린다. 지금은 아무것도 그리지 않는다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-3 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiGrade } from "@/server/omikuji/grades";

import type { OmikujiResultCopy } from "./copy";

export interface OmikujiShareBoxProps {
  url: string;
  grade: OmikujiGrade;
  copy: OmikujiResultCopy;
  nav?: Navigator;
}

export function OmikujiShareBox(props: OmikujiShareBoxProps): JSX.Element | null {
  void props;
  return null;
}
