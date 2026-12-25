/**
 * 주간 첫 열람 기록이다 (ADR-0008 6절 `weekly-views.ts`). 궁합·결과·그룹 주소를 주마다 한 행으로 남긴다.
 *
 * 결과 표 `readings` 의 만든 시각은 `created_at text not null` 이다 (`migrations/0001_init.sql`·`lib/db/d1.ts:93-103`).
 * 새 표 `weekly_views` 는 이관 0006 이 만든다.
 *
 * 운영 스크립트가 Node 로 직접 읽으므로 값 import 는 상대 경로 `.ts` 로 쓴다. `@/lib/db` 는 getter 안에서만 동적으로 부른다.
 * D1 바인딩이 없는 로컬 `next dev` 에서는 프로세스 안 메모리 저장소를 쓴다. 지표는 운영 전용이라 파일에 남기지 않는다.
 */

import type { D1Database } from "@/lib/db/d1";
import type { WeekKey } from "@/server/fortune-calendar/kst-period";

import { kstWeekKey } from "../fortune-calendar/kst-period.ts";

export type ViewKind = "match" | "result" | "group";

const VIEW_KINDS: readonly ViewKind[] = ["match", "result", "group"];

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

interface WeeklyViewDbRow {
  kind: string;
  target_id: string;
  week_start: string;
  first_viewed_at: string;
}

function isViewKind(raw: string): raw is ViewKind {
  return (VIEW_KINDS as readonly string[]).includes(raw);
}

// 자리표시는 `?NNN` 이 아니라 익명 `?` 다. 인수 시험(TC-fortune-calendar-084)과 V3 가 `sqliteD1()` 위에서
// 이 저장소를 돌리는데 그 `node:sqlite` 는 `?NNN` 에 위치 인자를 묶지 못한다(`lib/__tests__/numberedD1.ts`).
export function createD1WeeklyViewStore(db: D1Database): WeeklyViewStore {
  return {
    async recordFirstView(row) {
      const result = await db
        .prepare(
          `insert into weekly_views (kind, target_id, week_start, first_viewed_at)
           values (?, ?, ?, ?)
           on conflict (kind, target_id, week_start) do nothing`,
        )
        .bind(row.kind, row.targetId, row.week, row.firstViewedAt.toISOString())
        .run();
      return { inserted: result.meta.changes === 1 };
    },

    async listViews(weeks) {
      if (weeks.length === 0) return [];
      const marks = weeks.map(() => "?").join(", ");
      const result = await db
        .prepare(
          `select kind, target_id, week_start, first_viewed_at from weekly_views where week_start in (${marks})`,
        )
        .bind(...weeks)
        .run<WeeklyViewDbRow>();
      const rows: WeeklyViewRow[] = [];
      for (const row of result.results) {
        if (!isViewKind(row.kind)) continue;
        rows.push({
          kind: row.kind,
          targetId: row.target_id,
          week: row.week_start,
          firstViewedAt: new Date(row.first_viewed_at),
        });
      }
      return rows;
    },
  };
}

export function createMemoryWeeklyViewStore(
  seed?: readonly WeeklyViewRow[],
): WeeklyViewStore & {
  failNext(error?: Error): void;
  rows(): WeeklyViewRow[];
  forget(kind: ViewKind, targetIds: readonly string[]): void;
} {
  const byKey = new Map<string, WeeklyViewRow>();
  const keyOf = (row: WeeklyViewRow) => `${row.kind}|${row.targetId}|${row.week}`;
  for (const row of seed ?? []) {
    if (!byKey.has(keyOf(row))) byKey.set(keyOf(row), { ...row });
  }
  let pendingFailure: Error | null = null;

  return {
    async recordFirstView(row) {
      if (pendingFailure !== null) {
        const error = pendingFailure;
        pendingFailure = null;
        throw error;
      }
      if (byKey.has(keyOf(row))) return { inserted: false };
      byKey.set(keyOf(row), { ...row });
      return { inserted: true };
    },
    async listViews(weeks) {
      return [...byKey.values()].filter((row) => weeks.includes(row.week)).map((row) => ({ ...row }));
    },
    failNext(error) {
      pendingFailure = error ?? new Error("메모리 저장소 쓰기 실패");
    },
    rows: () => [...byKey.values()].map((row) => ({ ...row })),
    forget(kind, targetIds) {
      for (const [key, row] of byKey) {
        if (row.kind === kind && targetIds.includes(row.targetId)) byKey.delete(key);
      }
    },
  };
}

const memoryFallback = createMemoryWeeklyViewStore();

/**
 * 로컬 파일 저장소가 결과·궁합·그룹을 지울 때 그 열람 줄도 지운다.
 * D1 은 지우는 batch 안에서 `weekly-view-statements.ts` 의 문장이 같은 일을 한다.
 */
export function forgetLocalWeeklyViews(kind: ViewKind, targetIds: readonly string[]): void {
  memoryFallback.forget(kind, targetIds);
}

/** 메서드를 부를 때마다 D1 바인딩을 읽는다. 만드는 줄에서는 던지지 않는다. */
export function getWeeklyViewStore(): WeeklyViewStore {
  const pick = async (): Promise<WeeklyViewStore> => {
    const { d1Binding } = await import("@/lib/db");
    const db = d1Binding();
    return db === null ? memoryFallback : createD1WeeklyViewStore(db);
  };
  return {
    recordFirstView: async (row) => (await pick()).recordFirstView(row),
    listViews: async (weeks) => (await pick()).listViews(weeks),
  };
}

/** ADR-0008 3절이 든 링크 미리보기 봇이다. 목록 밖 봇은 섞일 수 있다. */
export const LINK_PREVIEW_BOT_PATTERNS: readonly RegExp[] = [
  /kakaotalk-scrap/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /slackbot/i,
  /discordbot/i,
  /telegrambot/i,
  /linkedinbot/i,
  /whatsapp/i,
  /line-poker/i,
  /googlebot/i,
  /bingbot/i,
];

/** User-Agent 가 없는 요청은 봇으로 보지 않는다. */
export function isLinkPreviewBot(userAgent: string | null): boolean {
  if (userAgent === null) return false;
  return LINK_PREVIEW_BOT_PATTERNS.some((pattern) => pattern.test(userAgent));
}

/** `Next-Router-Prefetch: 1`, `Purpose: prefetch`, `Sec-Purpose: prefetch` 헤더를 본다. */
export function isPrefetchRequest(headers: Headers): boolean {
  if (headers.get("next-router-prefetch") === "1") return true;
  if (headers.get("purpose")?.toLowerCase() === "prefetch") return true;
  const secPurpose = headers.get("sec-purpose");
  if (secPurpose === null) return false;
  return secPurpose
    .toLowerCase()
    .split(/[;,]/)
    .some((word) => word.trim() === "prefetch");
}

/** throw 하지 않는다. 페이지는 `(await headers())` 를 넘긴다. */
export async function recordWeeklyView(
  input: { kind: ViewKind; targetId: string; now: Date; headers: Headers },
  deps?: { store: WeeklyViewStore },
): Promise<"recorded" | "already" | "skipped_bot" | "skipped_prefetch" | "failed"> {
  if (isLinkPreviewBot(input.headers.get("user-agent"))) return "skipped_bot";
  if (isPrefetchRequest(input.headers)) return "skipped_prefetch";
  try {
    const store = deps?.store ?? getWeeklyViewStore();
    const { inserted } = await store.recordFirstView({
      kind: input.kind,
      targetId: input.targetId,
      week: kstWeekKey(input.now),
      firstViewedAt: input.now,
    });
    return inserted ? "recorded" : "already";
  } catch (error) {
    console.error(`[weekly-view] 기록 실패: ${error instanceof Error ? error.message : String(error)}`);
    return "failed";
  }
}
