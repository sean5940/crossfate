/**
 * 뽑기 결과 본문이다 (ADR-0035 2.7·6절, UX-omikuji-draw-02). 서버 컴포넌트다. TASK-3 이 그린다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-3 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiResultView } from "@/server/omikuji/result-view";

import type { OmikujiResultCopy } from "./copy";

export function OmikujiResult(props: {
  view: OmikujiResultView;
  shareUrl: string;
  sajuHref: string;
  redrawHref: string;
  copy?: OmikujiResultCopy;
}): JSX.Element | null {
  void props;
  return null;
}
