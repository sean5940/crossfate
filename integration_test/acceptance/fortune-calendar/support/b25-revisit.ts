/**
 * 재열람 집계 시험 셋(046·047·054)이 같이 쓰는 도우미다.
 *
 * - `held`: 운영 스크립트가 `getWeeklyViewStore`·`getRevisitReportStore`·`getResultCreatedSource` 로 얻는 저장소 자리다.
 *   시험 파일이 `vi.mock` 으로 이 자리를 돌려주게 걸고 `resetHeld` 로 경우마다 새로 채운다.
 * - `viewRow`: 열람 기록 한 행이다. 첫 열람 시각은 그 주 월요일 정오(KST)다.
 * - `lastJson`: 출력의 끝 줄을 JSON 으로 읽는다. 읽을 수 없으면 null 이라 스텁의 빈 출력도 던지지 않고 기대값 쪽에서 실패한다.
 */

import type { WeekKey } from "@/server/fortune-calendar/kst-period";
import type { RevisitReportRow } from "@/server/metrics/revisit";
import type { RevisitReportStore } from "@/server/metrics/revisit-store";
import type { ViewKind, WeeklyViewRow, WeeklyViewStore } from "@/server/metrics/weekly-views";

import { kstAt } from "./dates";

export function viewRow(kind: ViewKind, targetId: string, week: WeekKey): WeeklyViewRow {
  return { kind, targetId, week, firstViewedAt: kstAt(week) };
}

export interface HeldRevisit {
  views: WeeklyViewStore;
  reports: RevisitReportStore & { all(): RevisitReportRow[] };
  results: { listResultsCreated(): Promise<Array<{ id: string; createdAt: Date }>> };
}

function viewStoreOf(rows: readonly WeeklyViewRow[]): WeeklyViewStore {
  const kept = [...rows];
  return {
    async recordFirstView(row) {
      const exists = kept.some((r) => r.kind === row.kind && r.targetId === row.targetId && r.week === row.week);
      if (!exists) kept.push(row);
      return { inserted: !exists };
    },
    async listViews(weeks) {
      return kept.filter((r) => weeks.includes(r.week));
    },
  };
}

function reportStoreOf(seed: readonly RevisitReportRow[]): HeldRevisit["reports"] {
  const kept = [...seed];
  return {
    async append(rows) {
      kept.push(...rows);
    },
    async list() {
      return [...kept];
    },
    all() {
      return [...kept];
    },
  };
}

export const held: HeldRevisit = {
  views: viewStoreOf([]),
  reports: reportStoreOf([]),
  results: { listResultsCreated: async () => [] },
};

export function resetHeld(input: {
  views?: readonly WeeklyViewRow[];
  reports?: readonly RevisitReportRow[];
  results?: ReadonlyArray<{ id: string; createdAt: Date }>;
}): void {
  const results = input.results ?? [];
  held.views = viewStoreOf(input.views ?? []);
  held.reports = reportStoreOf(input.reports ?? []);
  held.results = { listResultsCreated: async () => [...results] };
}

export function lastJson(lines: readonly string[]): Record<string, unknown> | null {
  const last = lines[lines.length - 1];
  if (last === undefined) return null;
  try {
    const parsed: unknown = JSON.parse(last);
    return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
