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

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OMIKUJI_LEGACY_GRADE_NAMES_EN } from "@/components/omikuji/copy.en";
import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";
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
import { OMIKUJI_INVITE_PREVIEW_PATH_EN, omikujiGradePreviewPath, omikujiPreviewPath, type OmikujiLocale } from "./paths";
import { localizedSlipContent, type SlipEnglishView, type SlipItemView } from "./slip-content";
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

/** 쪽지 판 화면 값이다(UX-epic-20261220-i2-02). 화면 순서대로 칸을 둔다. 항목 수는 1판이 여덟, 2판이 열이다. */
export interface OmikujiSlipContent {
  grade: OmikujiSlipGrade;
  stickNo: number;
  stickLine: string;
  gradeName: string;
  gradeHanja: string;
  art: { src: string; alt: string };
  poem: readonly [string, string, string];
  items: readonly SlipItemView[];
  /** 영어 화면에만 있다. */
  english?: SlipEnglishView;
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
  /** 글을 고를 언어다. 없으면 한국어다. 어느 기록을 여는지는 바꾸지 않는다. */
  locale?: OmikujiLocale;
}

/** 옛 일곱 단계의 이름이다. 시조와 풀이는 한국어뿐이라 영어 화면도 원문을 보인다. */
function legacyGradeName(grade: OmikujiGrade, locale: OmikujiLocale): string {
  return locale === "en" ? OMIKUJI_LEGACY_GRADE_NAMES_EN[grade] : OMIKUJI_GRADE_NAMES_KO[grade];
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
  const locale = deps?.locale ?? "ko";
  const store = deps?.store ?? getDrawStore();
  const record = await store.findDraw(token, kstDay, drawIndex);
  if (record === null) return null;
  const verse = verseFor(record.grade, record.verseNo);
  if (verse === null) return null;
  return {
    kstDay: record.kstDay,
    drawIndex: record.drawIndex,
    grade: record.grade,
    gradeName: legacyGradeName(record.grade, locale),
    verse,
    inkSrc: inkArtSrc(record.grade),
    inkAlt: omikujiCopy(locale).result.inkAlt[record.grade],
    remainingToday: await remainingFor(store, token, record.kstDay),
    shareId: await store.ensureShareId(record.drawId),
    isPast: kstDateKey((deps?.clock ?? systemClock).now()) > record.kstDay,
  };
}

/** 행의 문구 판으로 읽은 글에 화면이 더 쓰는 칸을 붙인다. 번호가 풀에 없으면 `SlipContentError` 가 그대로 나간다. */
function slipScreenContent(record: SlipRecord, locale: OmikujiLocale = "ko"): OmikujiSlipContent {
  const { gradeName, gradeHanja, stickLine, art, poem, items, english } = localizedSlipContent(record, locale);
  return {
    grade: record.grade,
    stickNo: record.stickNo,
    stickLine,
    gradeName,
    gradeHanja,
    art: { src: art.src, alt: art.alt },
    poem,
    items,
    ...(english === undefined ? {} : { english }),
  };
}

/**
 * 쪽지 판 결과 화면 값이다. 쪽지 행이 없으면 null 이고 페이지는 옛 판으로 넘어간다.
 * 행은 있는데 글을 찾지 못하면 공유 ID 를 만들기 전에 `SlipContentError` 를 던진다.
 */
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
  const content = slipScreenContent(record, deps?.locale);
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
  const locale = deps.locale ?? "ko";
  const record = await readShared(shareId, deps);
  if (record === null || isSlipRecord(record)) return null;
  const verse = verseFor(record.grade, record.verseNo);
  if (verse === null) return null;
  return {
    kstDay: record.kstDay,
    grade: record.grade,
    gradeName: legacyGradeName(record.grade, locale),
    sijo: [verse.chojang, verse.jungjang, verse.jongjang],
    readingSummary: readingSummary(verse.reading),
    inkSrc: inkArtSrc(record.grade),
    inkAlt: omikujiCopy(locale).result.inkAlt[record.grade],
    previewPath: locale === "en" ? OMIKUJI_INVITE_PREVIEW_PATH_EN : omikujiPreviewPath(record.grade, record.verseNo),
  };
}

/** 쪽지 판 공유 보기다. 옛 행이거나 없으면 null 이고 글 번호가 풀에 없으면 `SlipContentError` 를 던진다. */
export async function loadSlipSharedView(
  shareId: string,
  deps: Partial<OmikujiPageDeps> = {},
): Promise<OmikujiSlipSharedView | null> {
  const record = await readShared(shareId, deps);
  if (record === null || !isSlipRecord(record)) return null;
  return {
    ...slipScreenContent(record, deps.locale),
    kstDay: record.kstDay,
    previewPath: omikujiGradePreviewPath(record.grade, deps.locale),
  };
}
