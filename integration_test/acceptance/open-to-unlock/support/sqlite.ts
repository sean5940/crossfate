/**
 * SQLite 시험 도구다. 시험 대역 `sqliteD1()` 을 감싸 쓰기 문장을 기록하고 `?NNN` 자리표시를 받게 한다.
 *
 * `sqliteD1()` 이 쓰는 `node:sqlite` 는 Node 22.19 에서 `?1`·`?2` 같은 번호 자리표시에 위치 인자를 묶지 못하고
 * `column index out of range` 로 던진다. 22.23 은 묶는다. 익명 `?` 는 어느 판이든 묶인다.
 * 그런데 저장소 SQL 은 ADR-0001 2절대로 `?NNN` 꼴이다.
 * 그래서 `createRecordingD1().db` 는 `prepare(sql).bind(...values)` 에서 SQL 의 `?NNN` 을 등장 순서대로 익명 `?` 로 풀고
 * 값 배열도 그 순서로 다시 만든다. `?1` 이 두 번 나오면 값도 두 번 들어간다.
 * 한계가 둘 있다. 문자열 리터럴이나 주석 안의 `?NNN` 도 바꾼다. 익명 `?` 와 `?NNN` 을 한 문장에 섞으면 값이 어긋난다.
 * `writes` 에는 바꾸기 전 원문을 남긴다. 쓰기 문장인지는 문장의 첫 단어로 판단한다(`isWriteSql`).
 *
 * `raw`(감싸지 않은 `sqliteD1()`) 는 판에 상관없이 받는 익명 `?` 만 쓴다. 시드는 `raw` 로 넣어 `writes` 에 섞이지 않게 한다.
 * `insertPurchaseRow`·`readPurchaseRow` 는 익명 `?` 를 써서 `raw` 와 `db` 어느 쪽에도 쓸 수 있다.
 * `createRecordingD1()` 을 부를 때마다 새 메모리 DB 가 만들어진다.
 *
 * apps/web 의 런타임 import 는 시험 대역 `sqliteD1` 하나다.
 */

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

type D1 = ReturnType<typeof sqliteD1>;
type Statement = ReturnType<D1["prepare"]>;

const WRITE_SQL = /^\s*(insert|update|delete|replace|create|alter|drop)\b/i;

export function isWriteSql(sql: string): boolean {
  return WRITE_SQL.test(sql);
}

function expandNumbered(sql: string, values: unknown[]): { sql: string; values: unknown[] } {
  const expanded: unknown[] = [];
  const text = sql.replace(/\?(\d+)/g, (_match, index: string) => {
    expanded.push(values[Number(index) - 1]);
    return "?";
  });
  return { sql: text, values: expanded.length > 0 ? expanded : values };
}

export function createRecordingD1(): { raw: D1; db: D1; writes: string[] } {
  const raw = sqliteD1();
  const writes: string[] = [];
  const wrap = (sql: string, values: unknown[]): Statement => {
    const execute = () => {
      if (isWriteSql(sql)) writes.push(sql);
      const expanded = expandNumbered(sql, values);
      return raw.prepare(expanded.sql).bind(...expanded.values);
    };
    return {
      bind: (...next: unknown[]) => wrap(sql, next),
      first: async <T>() => execute().first<T>(),
      run: async <T>() => execute().run<T>(),
    };
  };
  return { raw, db: { prepare: (sql: string) => wrap(sql, []), batch: raw.batch }, writes };
}

/** 준 칸만 `purchases` 에 넣는다. 값은 문자열이든 숫자든 준 그대로 저장한다. */
export async function insertPurchaseRow(d1: D1, row: Record<string, string | number | null>): Promise<void> {
  const columns = Object.keys(row);
  const invalid = columns.find((column) => !/^[a-z_]+$/.test(column));
  if (invalid !== undefined) throw new Error(`칸 이름은 소문자와 밑줄만 쓸 수 있습니다: ${invalid}`);
  const marks = columns.map(() => "?").join(", ");
  await d1
    .prepare(`insert into purchases (${columns.join(", ")}) values (${marks})`)
    .bind(...Object.values(row))
    .run();
}

export async function readPurchaseRow(d1: D1, id: string): Promise<Record<string, unknown> | null> {
  return d1.prepare("select * from purchases where id = ?").bind(id).first<Record<string, unknown>>();
}
