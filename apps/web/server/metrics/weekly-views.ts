/**
 * 주간 조회 기록의 스텁이다 (ADR-0008 6절 `weekly-views.ts`). TASK-9 가 채운다.
 * 스텁은 아무것도 저장하지 않고 `recordWeeklyView` 는 `failed` 를 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 16·17): `Store` 에 결과 목록을 내는 메서드가 없고 결과 표 `readings` 의 만든 시각은 `created_at text not null` 이다
 * (`migrations/0001_init.sql`·`lib/db/d1.ts:93-103`). 새 표 `weekly_views` 는 이관 0006 이 만든다.
 */

import type { D1Database } from "@/lib/db/d1";
import type { WeekKey } from "@/server/fortune-calendar/kst-period";

export type ViewKind = "match" | "result" | "group";

/** `weekly_views` 칸 전부다 (AC-fortune-calendar-046). */
export const WEEKLY_VIEW_COLUMNS = ["kind", "target_id", "week_start", "first_viewed_at"] as const;

export interface WeeklyViewRow {
  kind: ViewKind;
  targetId: string;
  week: WeekKey;
  firstViewedAt: Date;
}

export interface WeeklyViewStore {
  /** `insert … on conflict do nothing` */
  recordFirstView(row: WeeklyViewRow): Promise<{ inserted: boolean }>;
  listViews(weeks: readonly WeekKey[]): Promise<WeeklyViewRow[]>;
}

function stubStore(): WeeklyViewStore {
  return {
    recordFirstView: async (_row) => ({ inserted: false }),
    listViews: async (_weeks) => [],
  };
}

/** `store()` 가 고른 구현(D1·파일) 위에 얹는다. */
export function getWeeklyViewStore(): WeeklyViewStore {
  return stubStore();
}

export function createD1WeeklyViewStore(_db: D1Database): WeeklyViewStore {
  return stubStore();
}

export function createMemoryWeeklyViewStore(
  _seed?: readonly WeeklyViewRow[],
): WeeklyViewStore & { failNext(error?: Error): void; rows(): WeeklyViewRow[] } {
  return {
    ...stubStore(),
    failNext: (_error) => undefined,
    rows: () => [],
  };
}

export const LINK_PREVIEW_BOT_PATTERNS: readonly RegExp[] = [];

export function isLinkPreviewBot(_userAgent: string | null): boolean {
  return false;
}

/** `Next-Router-Prefetch: 1`, `Purpose: prefetch`, `Sec-Purpose: prefetch` 헤더를 본다. */
export function isPrefetchRequest(_headers: Headers): boolean {
  return false;
}

/** throw 하지 않는다. 페이지는 `(await headers())` 를 넘긴다. */
export async function recordWeeklyView(
  _input: { kind: ViewKind; targetId: string; now: Date; headers: Headers },
  _deps?: { store: WeeklyViewStore },
): Promise<"recorded" | "already" | "skipped_bot" | "skipped_prefetch" | "failed"> {
  return "failed";
}
