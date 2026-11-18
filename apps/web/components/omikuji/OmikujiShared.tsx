/**
 * 결과별 공유 페이지 본문이다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다. TASK-1 이 그린다.
 * 지금은 아무것도 그리지 않는다. 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-1 이 `JSX.Element` 로 좁힌다.
 *
 * `view` 의 타입 `OmikujiSharedView` 는 `result-view.ts` 가 내보낸다(impl batch 9). 그 파일이 이 batch 보다 늦게
 * 바뀌므로 같은 칸을 가진 모양을 여기서 따로 적었다. 칸이 같아 `OmikujiSharedView` 를 그대로 넘길 수 있고
 * TASK-1 이 이 모양을 지우고 가져오기로 바꾼다.
 */

import type { JSX } from "react";

import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { OmikujiGrade } from "@/server/omikuji/grades";

import type { OmikujiSharedCopy } from "./copy";

interface SharedViewShape {
  kstDay: DateKey;
  grade: OmikujiGrade;
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  inkSrc: string;
  inkAlt: string;
  burned: boolean;
  previewPath: string;
}

export function OmikujiShared(props: {
  view: SharedViewShape;
  copy: OmikujiSharedCopy;
  drawHref: string;
}): JSX.Element | null {
  void props;
  return null;
}
