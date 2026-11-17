/**
 * 뽑기 결과 화면이 그릴 값이다 (ADR-0035 6절).
 *
 * 화면 값에는 토큰·뽑기 ID 칸이 없다. `loadResultView` 는 읽기만 하고 남은 횟수를 줄이지 않는다.
 * 남은 횟수는 결과를 뽑은 날이 아니라 지금(오늘) 기준이다.
 */
import "server-only";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import { kstDateKey } from "@/server/fortune-calendar/kst-period";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import { systemClock } from "@/server/time";
import type { Clock } from "@/server/time";

import { getDrawStore, remainingFor } from "./draw-store";
import type { DrawStore } from "./draw-store";
import { OMIKUJI_GRADE_NAMES_KO } from "./grades";
import type { OmikujiDrawIndex, OmikujiGrade } from "./grades";
import { verseFor } from "./verses";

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
  if (token === null) return null;
  const store = deps?.store ?? getDrawStore();
  const clock = deps?.clock ?? systemClock;
  const record = await store.findDraw(token, kstDay, drawIndex);
  if (record === null) return null;
  const verse = verseFor(record.grade, record.verseNo);
  if (verse === null) return null;
  return {
    kstDay: record.kstDay,
    drawIndex: record.drawIndex,
    grade: record.grade,
    gradeName: OMIKUJI_GRADE_NAMES_KO[record.grade],
    verse,
    inkSrc: inkArtSrc(record.grade),
    inkAlt: OMIKUJI_RESULT_COPY_KO.inkAlt[record.grade],
    remainingToday: await remainingFor(store, token, kstDateKey(clock.now())),
  };
}

export function inkArtSrc(grade: OmikujiGrade): string {
  return `/omikuji/ink/${grade}.webp`;
}
