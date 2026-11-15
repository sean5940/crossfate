// db 호출을 종류(batch·run·first)와 SQL 글자로 기록하는 얇은 대역이다.
// `countingD1().writeCalls()` 는 batch 안 문장과 run 직접 호출을 가르지 못해서
// 「insert 를 담은 batch 호출이 몇 번이고 run 호출이 몇 번인가」 를 이 도우미로 센다.
import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";

export interface DbCall {
  kind: "batch" | "run" | "first";
  /** batch 는 안에 든 문장 SQL 전부이고 run·first 는 그 문장 하나다. */
  sqls: string[];
}

/**
 * 넘긴 db 를 감싸 호출을 `calls` 에 쌓는다. 문장 객체를 감싸므로 `batch` 는 겉문장을 안쪽 문장으로 풀어 넘긴다.
 * 넘기는 db 가 `countingD1` 이면 안쪽 문장을 알아보는 그 db 의 `batch` 가 그대로 돈다.
 */
export function recordDbCalls(db: D1Database): { db: D1Database; calls: DbCall[]; reset(): void } {
  const calls: DbCall[] = [];
  const inner = new WeakMap<D1PreparedStatement, D1PreparedStatement>();
  const sqlOf = new WeakMap<D1PreparedStatement, string>();

  const wrap = (sql: string, statement: D1PreparedStatement): D1PreparedStatement => {
    const outer: D1PreparedStatement = {
      bind: (...values: unknown[]) => wrap(sql, statement.bind(...values)),
      first: <T>() => {
        calls.push({ kind: "first", sqls: [sql] });
        return statement.first<T>();
      },
      run: <T>() => {
        calls.push({ kind: "run", sqls: [sql] });
        return statement.run<T>();
      },
    };
    inner.set(outer, statement);
    sqlOf.set(outer, sql);
    return outer;
  };

  return {
    db: {
      prepare: (sql: string) => wrap(sql, db.prepare(sql)),
      batch: <T>(statements: D1PreparedStatement[]) => {
        calls.push({ kind: "batch", sqls: statements.map((statement) => sqlOf.get(statement) ?? "") });
        return db.batch<T>(statements.map((statement) => inner.get(statement) ?? statement));
      },
    },
    calls,
    reset: () => {
      calls.length = 0;
    },
  };
}

/** 종류가 `kind` 이고 SQL 중 하나가 `verb`(insert·update·delete 등)로 시작하는 호출만 거른다. */
export function callsWith(calls: readonly DbCall[], kind: DbCall["kind"], verb: string): DbCall[] {
  const start = new RegExp(`^\\s*${verb}\\b`, "i");
  return calls.filter((call) => call.kind === kind && call.sqls.some((sql) => start.test(sql)));
}
