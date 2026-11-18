/**
 * 결과별 공유 페이지 본문이다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다. TASK-1 이 그린다.
 * 지금은 아무것도 그리지 않는다. 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-1 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiSharedView } from "@/server/omikuji/result-view";

import type { OmikujiSharedCopy } from "./copy";

export function OmikujiShared(props: {
  view: OmikujiSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
}): JSX.Element | null {
  void props;
  return null;
}
