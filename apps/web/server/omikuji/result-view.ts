/**
 * 뽑기 결과·공유 화면이 그릴 값이다 (ADR-0035 6절, ADR-0041 6절, ADR-0069 6절).
 *
 * 화면 값에는 토큰·뽑기 ID 칸이 없다. 결과 화면은 쪽지 표(`omikuji_slips`)를 먼저 보고 없으면 옛 표(`omikuji_draws`)를 본다.
 * - `loadSlipResultView` 는 쪽지 행을 쪽지 판 보기로 바꾼다. 없으면 null 이라 페이지가 옛 판(`loadResultView`)으로 넘어간다.
 * - `loadResultView(token, …)` 는 옛 판 보기다. 옛 행만 읽고 공유 ID 말고는 쓰지 않는다.
 * - `loadResultView(store, token, …)` 는 ADR 꼴이다. 두 표를 차례로 읽기만 하고 어느 표의 행인지 돌려준다.
 * `loadSharedView`·`loadSlipSharedView` 는 쿠키를 읽지 않고 `ensureShareId` 도 부르지 않는다. 공유 ID 로 읽은 기록만 그린다.
 */
import "server-only";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiFortuneItem,
  type OmikujiSlipGrade,
  type OmikujiSlipPool,
} from "@/content/omikuji/slips.ko";
import type { OmikujiVerse } from "@/content/omikuji/verses.ko";
import { kstDateKey, type DateKey } from "@/server/fortune-calendar/kst-period";
import { systemClock, type Clock } from "@/server/time";

import {
  getDrawStore,
  isSlipRecord,
  remainingFor,
  type DrawRecord,
  type DrawStore,
  type SharedRecord,
  type SlipRecord,
} from "./draw-store";
import { OMIKUJI_GRADE_NAMES_KO, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
import { omikujiPreviewPath } from "./paths";
import { readingSummary, verseFor } from "./verses";

/** 결과 화면이 그릴 한 장이다(ADR-0069 6절). 새 쪽지 행이면 slip, 옛 원통 행이면 legacy 다. */
export type ResultView = { kind: "slip"; record: SlipRecord } | { kind: "legacy"; record: DrawRecord };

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
  /** 뽑은 KST 날짜가 오늘(서버 렌더 시각의 KST 날짜)보다 앞이면 참이다 (ADR-0044 2.2). 읽기만 한다. */
  isPast: boolean;
}

/** 쪽지 한 장의 여덟 항목 가운데 하나다. */
export interface OmikujiSlipItemView {
  item: OmikujiFortuneItem;
  label: string;
  line: string;
}

/** 쪽지 판 화면 값이다(UX-epic-20261220-02). 화면 순서대로 칸을 둔다. */
export interface OmikujiSlipContent {
  grade: OmikujiSlipGrade;
  stickNo: number;
  gradeName: string;
  gradeHanja: string;
  art: { src: string; alt: string };
  poem: readonly [string, string, string];
  items: readonly OmikujiSlipItemView[];
}

export interface OmikujiSlipResultView extends OmikujiSlipContent {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  remainingToday: number;
  shareId: string;
  isPast: boolean;
}

/** 결과·공유 페이지의 의존성이다. */
export interface OmikujiPageDeps {
  store: DrawStore;
  clock: Clock;
  cookieHeader: string | null;
  siteOrigin: string;
}

/** ADR 꼴: 쪽지 표를 먼저, 없으면 옛 표를 읽는다. 쓰지 않는다. */
export function loadResultView(store: DrawStore, token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<ResultView | null>;
/** 옛 판 화면 값이다. 옛 표 행만 읽는다. */
export function loadResultView(
  token: string | null,
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiResultView | null>;
export async function loadResultView(
  first: DrawStore | string | null,
  second: string,
  third: DateKey | OmikujiDrawIndex,
  fourth?: OmikujiDrawIndex | Partial<OmikujiPageDeps>,
): Promise<ResultView | OmikujiResultView | null> {
  if (first !== null && typeof first === "object") {
    return readResultRecord(first, second, third as DateKey, fourth as OmikujiDrawIndex);
  }
  return loadLegacyResultView(first, second, third as OmikujiDrawIndex, fourth as Partial<OmikujiPageDeps> | undefined);
}

async function readResultRecord(store: DrawStore, token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<ResultView | null> {
  const slip = await store.findSlipByDay(token, kstDay, drawIndex);
  if (slip !== null) return { kind: "slip", record: slip };
  const legacy = await store.findDraw(token, kstDay, drawIndex);
  return legacy === null ? null : { kind: "legacy", record: legacy };
}

async function loadLegacyResultView(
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
    isPast: kstDateKey((deps?.clock ?? systemClock).now()) > record.kstDay,
  };
}

/**
 * 쪽지 행의 번호들을 문구 풀에서 찾아 화면 값으로 바꾼다.
 * 풀에 없는 번호가 하나라도 있으면 null 이다(옛 판의 글 번호 없음과 같은 404 갈래).
 */
export function slipContent(
  record: Pick<SlipRecord, "grade" | "stickNo" | "poemNo" | "artNo" | "itemLines">,
  pool: OmikujiSlipPool = OMIKUJI_SLIP_POOL_KO,
): OmikujiSlipContent | null {
  const grade = record.grade;
  const labels = OMIKUJI_SLIP_GRADE_LABELS[grade];
  const poem = pool.poems[grade]?.find((candidate) => candidate.no === record.poemNo);
  const art = pool.art[grade]?.find((candidate) => candidate.no === record.artNo);
  if (labels === undefined || poem === undefined || art === undefined) return null;
  if (record.itemLines.length !== OMIKUJI_FORTUNE_ITEMS.length) return null;
  const items: OmikujiSlipItemView[] = [];
  for (const [index, item] of OMIKUJI_FORTUNE_ITEMS.entries()) {
    const lineNo = record.itemLines[index];
    const line = lineNo === undefined ? undefined : pool.lines[grade][item][lineNo - 1];
    if (line === undefined) return null;
    items.push({ item, label: OMIKUJI_FORTUNE_ITEM_LABELS[item], line });
  }
  return {
    grade,
    stickNo: record.stickNo,
    gradeName: labels.ko,
    gradeHanja: labels.hanja,
    art: { src: art.src, alt: art.alt },
    poem: [poem.chojang, poem.jungjang, poem.jongjang],
    items,
  };
}

/** 쪽지 판 결과 화면 값이다. 쪽지 행이 없으면 null 이고 페이지는 옛 판으로 넘어간다. */
export async function loadSlipResultView(
  token: string | null,
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  deps?: Partial<OmikujiPageDeps>,
): Promise<OmikujiSlipResultView | null> {
  if (token === null) return null;
  const store = deps?.store ?? getDrawStore();
  const record = await store.findSlipByDay(token, kstDay, drawIndex);
  if (record === null) return null;
  const content = slipContent(record);
  if (content === null) return null;
  return {
    ...content,
    kstDay: record.kstDay,
    drawIndex: record.drawIndex,
    remainingToday: await remainingFor(store, token, record.kstDay),
    shareId: await store.ensureShareId(record.drawId),
    isPast: kstDateKey((deps?.clock ?? systemClock).now()) > record.kstDay,
  };
}

export function inkArtSrc(grade: OmikujiGrade): string {
  return `/omikuji/ink/${grade}.webp`;
}

/**
 * 새 등급 공유 미리보기는 공통 그림 한 장이다(ADR-0069 2.3 기본 갈래).
 * 열 등급마다 미리보기를 새로 그리지 않고 옛 「보통」 첫 장을 쓴다.
 */
export const OMIKUJI_SLIP_PREVIEW_PATH = omikujiPreviewPath("botong", 1);

/** 뽑기 ID·토큰·소원·남은 횟수 칸이 없다. 공유 페이지 HTML 에 그 값이 들어갈 길이 없다. */
export interface OmikujiSharedView {
  kstDay: DateKey;
  grade: OmikujiGrade;
  gradeName: string;
  sijo: readonly [string, string, string];
  readingSummary: string;
  inkSrc: string;
  inkAlt: string;
  previewPath: string;
}

/** 쪽지 판 공유 보기다. 뽑기 ID·토큰 칸이 없다. */
export interface OmikujiSlipSharedView extends OmikujiSlipContent {
  kstDay: DateKey;
  previewPath: string;
}

async function readShared(shareId: string, deps: Partial<OmikujiPageDeps>): Promise<SharedRecord | null> {
  const store = deps.store ?? getDrawStore();
  return store.findByShareId(shareId);
}

/** 옛 판 공유 보기다. 꼴이 틀린 ID·기록 없음·쪽지 행·글 번호가 풀에 없음은 모두 null 이다. */
export async function loadSharedView(
  shareId: string,
  deps: Partial<OmikujiPageDeps> = {},
): Promise<OmikujiSharedView | null> {
  const record = await readShared(shareId, deps);
  if (record === null || isSlipRecord(record)) return null;
  const verse = verseFor(record.grade, record.verseNo);
  if (verse === null) return null;
  return {
    kstDay: record.kstDay,
    grade: record.grade,
    gradeName: OMIKUJI_GRADE_NAMES_KO[record.grade],
    sijo: [verse.chojang, verse.jungjang, verse.jongjang],
    readingSummary: readingSummary(verse.reading),
    inkSrc: inkArtSrc(record.grade),
    inkAlt: OMIKUJI_RESULT_COPY_KO.inkAlt[record.grade],
    previewPath: omikujiPreviewPath(record.grade, record.verseNo),
  };
}

/** 쪽지 판 공유 보기다. 옛 행이거나 없으면 null 이다. */
export async function loadSlipSharedView(
  shareId: string,
  deps: Partial<OmikujiPageDeps> = {},
): Promise<OmikujiSlipSharedView | null> {
  const record = await readShared(shareId, deps);
  if (record === null || !isSlipRecord(record)) return null;
  const content = slipContent(record);
  if (content === null) return null;
  return { ...content, kstDay: record.kstDay, previewPath: OMIKUJI_SLIP_PREVIEW_PATH };
}
