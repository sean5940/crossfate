"use client";

/**
 * 뽑기 판이다 (ADR-0035 6절, UX-omikuji-draw-01). TASK-2 가 그린다. 지금은 아무것도 그리지 않는다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-2 가 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiDrawCopy } from "./copy";

export interface OmikujiDrawPanelProps {
  remaining: number;
  lastResultPath: string | null;
  copy: OmikujiDrawCopy;
  endpoint?: string;
}

export function OmikujiDrawPanel(props: OmikujiDrawPanelProps): JSX.Element | null {
  void props;
  return null;
}
