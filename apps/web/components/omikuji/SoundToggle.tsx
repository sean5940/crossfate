"use client";

/**
 * 「소리·진동 켜기」 토글 버튼이다 (ADR-0041 6절, UX-omikuji-draw-i2-01). TASK-2 가 그린다. 지금은 아무것도 그리지 않는다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-2 가 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

export function SoundToggle(props: { label: string; on: boolean; onChange(on: boolean): void }): JSX.Element | null {
  void props;
  return null;
}
