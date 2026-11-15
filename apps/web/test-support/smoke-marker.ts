// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0031 6절).
// countingD1 은 대역 D1 의 batch·run 호출을 세고 batch 를 한 트랜잭션으로 묶는다.
import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";

const WRITE_SQL = /^\s*(insert|update|delete|replace|drop|create|alter)\b/i;

/** 세는 db 마다 감싸기 전 db 다. 어댑터의 준비·정리 SQL 을 세기에 넣지 않으려고 쓴다. */
const rawDbs = new WeakMap<D1Database, D1Database>();

interface CountingD1 extends D1Database {
  /** `batch` 를 부른 수다. 안에 든 문장 수와 상관없이 한 번에 1 이다. */
  batchCalls(): number;
  /** 문장의 `run()` 을 부른 수다. select 도 센다. `first()` 와 batch 안의 문장은 세지 않는다. */
  runCalls(): number;
  /** insert·update·delete 같은 쓰기 문장을 `run()`·`first()`·batch 로 실행한 수다. 문장마다 1 이다. */
  writeCalls(): number;
}

/**
 * 대역 D1 을 감싸 batch·run 호출 수를 센다.
 *
 * `sqliteD1()` 의 batch 는 문장을 차례로 run 할 뿐 트랜잭션이 아니다. 운영 D1 의 batch 는 한 트랜잭션이라(ADR-0031 2.1)
 * 여기서 batch 를 begin·commit 으로 묶고 문장 하나가 실패하면 rollback 한 뒤 그 오류를 다시 던진다.
 * 이미 묶는 중인 batch 가 있으면 새로 begin 하지 않는다(트랜잭션 안에서 begin 은 던진다).
 */
export function countingD1(db: D1Database): CountingD1 {
  const inner = new WeakMap<D1PreparedStatement, D1PreparedStatement>();
  const sqlOf = new WeakMap<D1PreparedStatement, string>();
  let batches = 0;
  let runs = 0;
  let writes = 0;
  let inTransaction = false;

  const countWrite = (sql: string) => {
    if (WRITE_SQL.test(sql)) writes += 1;
  };

  const wrap = (sql: string, statement: D1PreparedStatement): D1PreparedStatement => {
    const outer: D1PreparedStatement = {
      bind: (...values: unknown[]) => wrap(sql, statement.bind(...values)),
      first: <T>() => {
        countWrite(sql);
        return statement.first<T>();
      },
      run: <T>() => {
        runs += 1;
        countWrite(sql);
        return statement.run<T>();
      },
    };
    inner.set(outer, statement);
    sqlOf.set(outer, sql);
    return outer;
  };

  const counting: CountingD1 = {
    prepare: (sql: string) => wrap(sql, db.prepare(sql)),
    batch: async <T>(statements: D1PreparedStatement[]) => {
      batches += 1;
      for (const s of statements) countWrite(sqlOf.get(s) ?? "");
      const unwrapped = statements.map((s) => inner.get(s) ?? s);
      if (inTransaction) return db.batch<T>(unwrapped);
      inTransaction = true;
      try {
        await db.prepare("begin").run();
        try {
          const out = await db.batch<T>(unwrapped);
          await db.prepare("commit").run();
          return out;
        } catch (error) {
          await db.prepare("rollback").run();
          throw error;
        }
      } finally {
        inTransaction = false;
      }
    },
    batchCalls: () => batches,
    runCalls: () => runs,
    writeCalls: () => writes,
  };
  rawDbs.set(counting, db);
  return counting;
}
