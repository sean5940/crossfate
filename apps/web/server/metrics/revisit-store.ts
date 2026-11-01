/**
 * 재열람 비율 실행 기록 저장소다 (ADR-0008 6절 `revisit-store.ts`). 표 `revisit_reports` 에 실행마다 행을 쌓는다.
 *
 * 같은 대상을 다시 돌리면 행이 더 쌓인다. 실행 기록이라 `unique` 를 두지 않았다 (ADR-0008 2절).
 * 새 표 `revisit_reports` 는 이관 0006 이 만든다. 기존 cron 은 매일 03:00 KST 다 (`apps/web/wrangler.jsonc:27-30,43-44`).
 *
 * 운영 스크립트가 Node 로 직접 읽으므로 값 import 는 상대 경로 `.ts` 로 쓴다. `@/lib/db` 는 getter 안에서만 동적으로 부른다.
 */

import type { D1Database } from "@/lib/db/d1";

import type { RevisitReportRow } from "./revisit";

export interface RevisitReportStore {
  append(rows: readonly RevisitReportRow[]): Promise<void>;
  list(): Promise<RevisitReportRow[]>;
}

/** `revisit_reports` 한 행을 읽은 그대로다. wrangler 어댑터가 같은 모양으로 읽는다. */
export interface RevisitReportDbRow {
  report: string;
  target: string;
  kind: string;
  denominator: number;
  numerator: number;
  rate_percent: number | null;
  ran_at: string;
}

/** `report`·`kind` 가 허용값 밖이면 던진다. 깨진 기록을 조용히 세지 않기 위해서다. */
export function reportRowFromDb(row: RevisitReportDbRow): RevisitReportRow {
  if (row.report !== "weekly" && row.report !== "yearly") {
    throw new Error(`revisit_reports.report 값이 허용 밖이다: ${row.report}`);
  }
  if (row.kind !== "match" && row.kind !== "result" && row.kind !== "group") {
    throw new Error(`revisit_reports.kind 값이 허용 밖이다: ${row.kind}`);
  }
  return {
    report: row.report,
    target: row.target,
    kind: row.kind,
    denominator: Number(row.denominator),
    numerator: Number(row.numerator),
    ratePercent: row.rate_percent === null ? null : Number(row.rate_percent),
    ranAt: new Date(row.ran_at),
  };
}

export function createD1RevisitReportStore(db: D1Database): RevisitReportStore {
  return {
    async append(rows) {
      if (rows.length === 0) return;
      await db.batch(
        rows.map((row) =>
          db
            .prepare(
              `insert into revisit_reports (report, target, kind, denominator, numerator, rate_percent, ran_at)
               values (?1, ?2, ?3, ?4, ?5, ?6, ?7)`,
            )
            .bind(row.report, row.target, row.kind, row.denominator, row.numerator, row.ratePercent, row.ranAt.toISOString()),
        ),
      );
    },

    async list() {
      const result = await db
        .prepare(
          "select report, target, kind, denominator, numerator, rate_percent, ran_at from revisit_reports order by rowid",
        )
        .run<RevisitReportDbRow>();
      return result.results.map(reportRowFromDb);
    },
  };
}

/** 메서드를 부를 때마다 D1 바인딩을 읽는다. 바인딩이 없는 로컬 `next dev` 에서는 쓰기를 버리고 빈 목록을 낸다. */
export function getRevisitReportStore(): RevisitReportStore {
  const pick = async (): Promise<RevisitReportStore | null> => {
    const { d1Binding } = await import("@/lib/db");
    const db = d1Binding();
    return db === null ? null : createD1RevisitReportStore(db);
  };
  return {
    append: async (rows) => {
      await (await pick())?.append(rows);
    },
    list: async () => (await (await pick())?.list()) ?? [],
  };
}
