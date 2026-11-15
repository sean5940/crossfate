// 연기 테스트 표지 인수 시험(scripts-smoke-mjs-db)이 함께 쓰는 지원 모듈이다.
// 시험 파일마다 같은 상수·헤더·행 읽기를 되풀이하지 않으려고 모았다.
import { fileURLToPath } from "node:url";

import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";
import { SMOKE_RUN_HEADER, SMOKE_TOKEN_HEADER } from "@/server/smoke-marker/marker";
import { countingD1, createPersonalResultViaRequest } from "@/test-support/smoke-marker";

export const TEST_SECRET = "crossfate-acceptance-smoke-secret-0123456789";
export const SHORT_SECRET = TEST_SECRET.slice(0, 31);
export const RUN_A = "smoke-20261114T120000Z-a1b2c3";
export const RUN_B = "smoke-20261114T130000Z-d4e5f6";

export type CountingDb = ReturnType<typeof countingD1>;
type Table = "readings" | "purchases" | "smoke_markers";

/** 표지 토큰과 실행 아이디를 담은 요청 헤더다. */
export function markerHeaders(token: string, runId: string): Record<string, string> {
  return { [SMOKE_TOKEN_HEADER]: token, [SMOKE_RUN_HEADER]: runId };
}

/** JSON 으로 읽히지 않거나 입력이 없으면 null 이다. 스텁이 기본값을 낼 때 단언 앞에서 던지지 않게 한다. */
export function tryJson(text: string | undefined): unknown {
  if (text === undefined) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** 저장소 뿌리 경로다. CLI 프로세스의 작업 디렉터리로 쓴다. */
export function repoRoot(): string {
  return fileURLToPath(new URL("../../../..", import.meta.url));
}

export async function countRows(db: D1Database, table: Table): Promise<number> {
  const row = await db.prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row?.n ?? 0;
}

/** 표의 모든 행을 첫 칸 순서로 읽는다. 호출 전후의 행 값이 그대로인지 견줄 때 쓴다. */
export async function snapshot(db: D1Database, table: Table): Promise<Record<string, unknown>[]> {
  const result = await db.prepare(`select * from ${table} order by 1`).run<Record<string, unknown>>();
  return result.results;
}

const INSERT_READING = "insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)";
const READING_INPUT = JSON.stringify({ date: "1990-05-15", gender: "female" });

export function insertReadingStatement(db: D1Database, id: string, createdAt: Date): D1PreparedStatement {
  return db.prepare(INSERT_READING).bind(id, null, READING_INPUT, createdAt.toISOString());
}

/** 만든 시각을 정해 결과 행을 직접 넣는다. 표지 표에는 닿지 않는다. */
export async function insertReading(db: D1Database, id: string, createdAt: Date): Promise<void> {
  await insertReadingStatement(db, id, createdAt).run();
}

interface MarkerRow {
  result_id: string;
  marked_at: string;
  run_id: string;
}

async function readingIds(db: D1Database): Promise<string[]> {
  const result = await db.prepare("select id from readings").run<{ id: string }>();
  return result.results.map((row) => row.id);
}

/** 표지 표가 없는 db(drop 대조)도 읽어야 해서 실패하면 빈 목록이다. */
async function markerRows(db: D1Database): Promise<MarkerRow[]> {
  try {
    const result = await db.prepare("select result_id, marked_at, run_id from smoke_markers").run<MarkerRow>();
    return result.results;
  } catch {
    return [];
  }
}

export interface ObservedRequest {
  status: number;
  resultId: string | null;
  readingsAdded: number;
  markersAdded: number;
  batchAdded: number;
  runAdded: number;
  markerRows: MarkerRow[];
}

/**
 * 결과를 만드는 요청 하나를 부르고 그 동안 늘어난 행과 호출 수를 읽는다.
 * 호출 수를 먼저 읽는다. 행을 읽는 `run()` 이 호출 수에 섞이지 않게 하려는 것이다.
 */
export async function observeRequest(
  db: CountingDb,
  options: { secret: string | null; headers: Readonly<Record<string, string>>; writer?: string },
): Promise<ObservedRequest> {
  const readingsBefore = new Set(await readingIds(db));
  const markersBefore = new Set((await markerRows(db)).map((row) => row.result_id));
  const batch0 = db.batchCalls();
  const run0 = db.runCalls();

  let outcome: { status: number; resultId: string | null };
  try {
    outcome = await createPersonalResultViaRequest({ db, ...options });
  } catch {
    outcome = { status: -1, resultId: null };
  }

  const batchAdded = db.batchCalls() - batch0;
  const runAdded = db.runCalls() - run0;
  const readingsAdded = (await readingIds(db)).filter((id) => !readingsBefore.has(id)).length;
  const newMarkers = (await markerRows(db)).filter((row) => !markersBefore.has(row.result_id));
  return {
    status: outcome.status,
    resultId: outcome.resultId,
    readingsAdded,
    markersAdded: newMarkers.length,
    batchAdded,
    runAdded,
    markerRows: newMarkers,
  };
}

const WRITE_SQL = /^\s*(insert|update|delete|replace|drop|create|alter)\b/i;

/**
 * 준비한 SQL 글자를 기록하는 얇은 대역이다. 문장 객체는 감싸지 않아 `countingD1.batch` 가 안쪽 문장을 알아본다.
 * `countingD1().writeCalls()` 는 표지 insert 도 세서 결과 표·구매 표에 닿은 쓰기만 가르려면 SQL 글자를 봐야 한다.
 */
export function spyWrites(db: D1Database): { db: D1Database; writesTo(table: string): string[] } {
  const sqls: string[] = [];
  return {
    db: {
      prepare: (sql: string) => {
        sqls.push(sql);
        return db.prepare(sql);
      },
      batch: <T>(statements: D1PreparedStatement[]) => db.batch<T>(statements),
    },
    writesTo: (table: string) => {
      const mention = new RegExp(`\\b${table}\\b`);
      return sqls.filter((sql) => WRITE_SQL.test(sql) && mention.test(sql));
    },
  };
}
