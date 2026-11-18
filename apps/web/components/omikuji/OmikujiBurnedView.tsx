/**
 * 재 상태 보기다 (ADR-0041 2.6·6절, UX-omikuji-draw-i2-02·03). 서버·클라이언트 공용이다. TASK-1 이 그린다.
 * 지금은 아무것도 그리지 않는다. 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-1 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX, ReactNode } from "react";

export function OmikujiBurnedView(props: {
  screen: "02" | "03";
  copy: { burnedTitle: string; burnedArtAlt: string; burnedNote: string };
  ordinal?: string;
  redraw?: { href: string; label: string } | null;
  children?: ReactNode;
}): JSX.Element | null {
  void props;
  return null;
}
