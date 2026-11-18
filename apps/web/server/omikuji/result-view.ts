/**
 * 뽑기 결과·공유 화면이 그릴 값이다 (ADR-0035 6절, ADR-0041 6절).
 *
 * 화면 값에는 토큰·뽑기 ID 칸이 없다. `loadResultView` 는 토큰으로 읽은 뽑기에 공유 ID 를 붙여 돌려주고
 * 토큰이 없거나 기록이 없으면 null 이다.
 * `loadSharedView` 는 쿠키를 읽지 않고 `ensureShareId` 도 부르지 않는다. 공유 ID 로 읽은 기록만 그린다.
 */
import "server-only";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { MonetizationConfig } from "@/server/ad-unlock/mode";
import type { Clock } from "@/server/time";

import { getOmikujiBurnStore, type OmikujiBurnStore } from "./burn-store";
import { getDrawStore, remainingFor, type DrawStore } from "./draw-store";
import { OMIKUJI_GRADE_NAMES_KO, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
import { OMIKUJI_BURNED_PREVIEW_PATH, omikujiPreviewPath } from "./paths";
import { readingSummary, verseFor } from "./verses";

export interface OmikujiResultView {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiGrade;
  gradeName: string;
  verse: OmikujiVerse;
  inkSrc: string;
  inkAlt: string;
  remainingToday: number;
  shareId: string;
  burned: boolean;
}

/** 결과·공유 페이지의 의존성. `burns` 가 null 이면 태운 시각을 null 로 본다. */
export interface OmikujiPageDeps {
  store: DrawStore;
  burns: OmikujiBurnStore | null;
  clock: Clock;
  config: MonetizationConfig;
  cookieHeader: string | null;
  siteOrigin: string;
}

export async function loadResultView(
  token: string | null,
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultView | null> {
  if (token === null) return null;
  const store = deps?.store ?? getDrawStore();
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
    remainingToday: await remainingFor(store, token, record.kstDay),
    shareId: await store.ensureShareId(record.drawId),
    burned: false,
  };
}

export function inkArtSrc(grade: OmikujiGrade): string {
  return `/omikuji/ink/${grade}.webp`;
}

/** 뽑기 ID·토큰·소원·남은 횟수 칸이 없다. 공유 페이지 HTML 에 그 값이 들어갈 길이 없다. */
export interface OmikujiSharedView {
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

/**
 * 공유 ID 로 읽은 뽑기를 공유 보기로 바꾼다. 꼴이 틀린 ID·기록 없음·글 번호가 풀에 없음은 모두 null(404)이다.
 * 재 상태여도 단계·시조는 실제 값으로 채운다. 숨기는 일은 컴포넌트가 한다.
 */
export async function loadSharedView(
  shareId: string,
  deps: Partial<OmikujiPageDeps> = {},
): Promise<OmikujiSharedView | null> {
  const store = deps.store ?? getDrawStore();
  const record = await store.findByShareId(shareId);
  if (record === null) return null;
  const verse = verseFor(record.grade, record.verseNo);
  if (verse === null) return null;
  const burns = deps.burns === undefined ? getOmikujiBurnStore() : deps.burns;
  const burned = burns !== null && (await burns.findBurn(record.drawId)) !== null;
  return {
    kstDay: record.kstDay,
    grade: record.grade,
    gradeName: OMIKUJI_GRADE_NAMES_KO[record.grade],
    sijo: [verse.chojang, verse.jungjang, verse.jongjang],
    readingSummary: readingSummary(verse.reading),
    inkSrc: inkArtSrc(record.grade),
    inkAlt: OMIKUJI_RESULT_COPY_KO.inkAlt[record.grade],
    burned,
    previewPath: burned ? OMIKUJI_BURNED_PREVIEW_PATH : omikujiPreviewPath(record.grade, record.verseNo),
  };
}
