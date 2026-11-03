/**
 * 번호 자리표시(`?1`·`?2`)를 받는 테스트용 D1. `sqliteD1()` 을 감싼다.
 *
 * 실제 D1 은 `?NNN` 자리표시에 위치 인자를 묶지만 `sqliteD1()` 이 쓰는 `node:sqlite` 는 묶지 못하고
 * `column index out of range` 로 던진다(`env.test.ts` 가 이 동작을 고정하므로 `sqliteD1()` 은 고치지 않는다).
 * 그래서 `bind` 로 넘긴 값에 맞춰 SQL 의 `?NNN` 을 등장 순서대로 익명 `?` 로 풀고 값 배열도 그 순서로 다시 만든다.
 * `?1` 이 두 번 나오면 값도 두 번 들어간다. `?NNN` 이 없는 문장은 그대로 넘긴다.
 * 문자열 리터럴 안의 `?NNN` 도 바꾸고, 익명 `?` 와 `?NNN` 을 한 문장에 섞으면 값이 어긋난다.
 */

import type { D1Database } from "../db/d1";
import { sqliteD1 } from "./sqliteD1";

type Statement = ReturnType<D1Database["prepare"]>;

function expandNumbered(sql: string, values: unknown[]): { sql: string; values: unknown[] } {
  const expanded: unknown[] = [];
  const text = sql.replace(/\?(\d+)/g, (_match, index: string) => {
    expanded.push(values[Number(index) - 1]);
    return "?";
  });
  return { sql: text, values: expanded.length > 0 ? expanded : values };
}

export function numberedD1(): D1Database {
  const raw = sqliteD1();
  const wrap = (sql: string, values: unknown[]): Statement => {
    const execute = () => {
      const expanded = expandNumbered(sql, values);
      return raw.prepare(expanded.sql).bind(...expanded.values);
    };
    return {
      bind: (...next: unknown[]) => wrap(sql, next),
      first: async <T>() => execute().first<T>(),
      run: async <T>() => execute().run<T>(),
    };
  };
  return { prepare: (sql: string) => wrap(sql, []), batch: raw.batch };
}
