/**
 * 뽑기 결과를 찾을 수 없을 때의 본문이다 (ADR-0042 6절, UX-omikuji-draw-i3-02). 서버 컴포넌트다. TASK-2 가 그린다.
 * 지금은 아무것도 그리지 않는다. 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-2 가 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiResultCopy } from "./copy";

export function OmikujiResultNotFound(props: { copy?: OmikujiResultCopy; drawHref?: string }): JSX.Element | null {
  void props;
  return null;
}
