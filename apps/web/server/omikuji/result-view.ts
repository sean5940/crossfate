/**
 * 뽑기 결과 화면이 그릴 값이다 (ADR-0035 6절).
 *
 * 화면 값에는 토큰·뽑기 ID 칸이 없다. `loadResultView` 는 TASK-3 이 채운다. 지금은 null 을 돌려준다.
 */
import "server-only";

import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { Clock } from "@/server/time";

import type { DrawStore } from "./draw-store";
import type { OmikujiDrawIndex, OmikujiGrade } from "./grades";

export interface OmikujiResultView {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiGrade;
  gradeName: string;
  verse: OmikujiVerse;
  inkSrc: string;
  inkAlt: string;
  remainingToday: number;
}

export async function loadResultView(
  token: string | null,
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  deps?: { store?: DrawStore; clock?: Clock },
): Promise<OmikujiResultView | null> {
  void token;
  void kstDay;
  void drawIndex;
  void deps;
  return null;
}

export function inkArtSrc(grade: OmikujiGrade): string {
  return `/omikuji/ink/${grade}.webp`;
}
