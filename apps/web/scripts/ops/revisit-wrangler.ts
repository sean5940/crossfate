/**
 * wrangler 로 부르는 D1 위의 재열람 지표 어댑터 넷이다. 열람 기록 읽기, 실행 기록 쌓기·읽기, 결과 만든 시각 읽기, 표지 결과 아이디 읽기를 낸다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 값으로 가져오지 않는다.
 *
 * wrangler 는 `?NNN` 묶음을 받지 못하므로(`ops-store.ts` 머리 주석) 값을 SQL 문자열에 직접 넣는다. 넣는 값은 모두 먼저 검사한다.
 * 주 키는 `isWeekKey`, 숫자는 `Number.isFinite`, `report`·`kind` 는 허용값, 시각은 `toISOString()`, 문자열 칸은 작은따옴표를 겹친다.
 * 이 SQL 은 실물 D1 로 확인하지 못했다. `ops-store.ts` 와 같은 한계다. 실물이 다르면 이 파일의 해당 문장만 고친다.
 */

import { isWeekKey } from "../../server/fortune-calendar/kst-period.ts";
import { reportRowFromDb } from "../../server/metrics/revisit-store.ts";
import type { RevisitReportDbRow, RevisitReportStore } from "../../server/metrics/revisit-store.ts";
import type { ResultCreatedSource } from "../../server/metrics/result-created-source.ts";
import type { ViewKind, WeeklyViewStore } from "../../server/metrics/weekly-views.ts";
import type { SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import type { QueryableD1 } from "./ops-store.ts";

const VIEW_KINDS: readonly string[] = ["match", "result", "group"];
const REPORT_KINDS: readonly string[] = ["weekly", "yearly"];

function quote(text: string): string {
  return `'${text.replaceAll("'", "''")}'`;
}

function finiteNumber(value: number, label: string): string {
  if (!Number.isFinite(value)) throw new Error(`${label} 값이 숫자가 아니다: ${value}`);
  return String(value);
}

export function createWranglerWeeklyViewStore(d1: QueryableD1): WeeklyViewStore {
  return {
    recordFirstView: async () => {
      throw new Error("wrangler 어댑터는 열람 기록을 쓰지 않는다. 운영 스크립트는 읽기만 한다.");
    },
    listViews: async (weeks) => {
      if (weeks.length === 0) return [];
      for (const week of weeks) {
        if (!isWeekKey(week)) throw new Error(`주 키 형식이 맞지 않는다: ${week}`);
      }
      const marks = weeks.map((week) => quote(week)).join(", ");
      const rows = await d1.query<{ kind: string; target_id: string; week_start: string; first_viewed_at: string }>(
        `select kind, target_id, week_start, first_viewed_at from weekly_views where week_start in (${marks});`,
      );
      return rows
        .filter((row) => VIEW_KINDS.includes(row.kind))
        .map((row) => ({
          kind: row.kind as ViewKind,
          targetId: row.target_id,
          week: row.week_start,
          firstViewedAt: new Date(row.first_viewed_at),
        }));
    },
  };
}

export function createWranglerRevisitReportStore(d1: QueryableD1): RevisitReportStore {
  return {
    append: async (rows) => {
      if (rows.length === 0) return;
      const statements = rows.map((row) => {
        if (!REPORT_KINDS.includes(row.report)) throw new Error(`report 값이 허용 밖이다: ${row.report}`);
        if (!VIEW_KINDS.includes(row.kind)) throw new Error(`kind 값이 허용 밖이다: ${row.kind}`);
        const rate = row.ratePercent === null ? "null" : finiteNumber(row.ratePercent, "ratePercent");
        return `insert into revisit_reports (report, target, kind, denominator, numerator, rate_percent, ran_at) values (${quote(row.report)}, ${quote(row.target)}, ${quote(row.kind)}, ${finiteNumber(row.denominator, "denominator")}, ${finiteNumber(row.numerator, "numerator")}, ${rate}, ${quote(row.ranAt.toISOString())});`;
      });
      await d1.query(statements.join("\n"));
    },
    list: async () => {
      const rows = await d1.query<RevisitReportDbRow>(
        "select report, target, kind, denominator, numerator, rate_percent, ran_at from revisit_reports order by rowid;",
      );
      return rows.map(reportRowFromDb);
    },
  };
}

/** 결과 수 스크립트가 표지 결과를 빼려고 읽는다. 표지 표의 `result_id` 한 칸만 읽는다. */
export function createWranglerSmokeMarkerSource(d1: QueryableD1): Pick<SmokeMarkerStore, "listMarkedResultIds"> {
  return {
    listMarkedResultIds: async () => {
      const rows = await d1.query<{ result_id: string }>("select result_id from smoke_markers;");
      return new Set(rows.map((row) => row.result_id));
    },
  };
}

export function createWranglerResultCreatedSource(d1: QueryableD1): ResultCreatedSource {
  return {
    listResultsCreated: async () => {
      const rows = await d1.query<{ id: string; created_at: string }>("select id, created_at from readings;");
      const created: Array<{ id: string; createdAt: Date }> = [];
      for (const row of rows) {
        const createdAt = new Date(row.created_at);
        if (Number.isNaN(createdAt.getTime())) continue;
        created.push({ id: row.id, createdAt });
      }
      return created;
    },
  };
}
