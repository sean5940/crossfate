"use client";

/**
 * 결과 화면이 그려질 때 방금 뽑은 결과면 뽑기 이벤트를 한 번 보낸다 (ADR-0035 6절). TASK-3 이 채운다.
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex, OmikujiGrade } from "@/server/omikuji/grades";

export function OmikujiDrawTracker(props: {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiGrade;
  storage?: Storage;
}): null {
  void props;
  return null;
}
