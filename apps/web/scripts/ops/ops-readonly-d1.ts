/**
 * wrangler 로 부르는 D1 의 `query` 를 읽기 전용 `D1Database` 꼴로 감싼다.
 *
 * 앱이 쓰는 `createD1ReactionStore`·`createD1ConversionSource` 를 운영 스크립트가 그대로 쓰게 하려는 것이다.
 * 그러면 표 이름과 SQL 이 앱 쪽 두 파일에만 남는다. 지원하는 것은 값 묶음 없는 `select` 문장의 `run()`·`first()` 뿐이다.
 * 그 밖의 문장과 `bind` 에 값을 주는 호출, `batch` 는 던진다. 운영 기록을 바꾸는 길을 처음부터 막아 둔다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 타입만 `import type` 으로 가져온다.
 */

import type { D1Database } from "../../lib/db/d1.ts";

export type ReadonlyQuery = (sql: string) => Promise<unknown[]>;

export function createReadonlyD1(query: ReadonlyQuery): D1Database {
  return {
    prepare(sql: string) {
      if (!/^\s*select\b/i.test(sql)) throw new Error("읽기 전용 D1 은 select 문장만 받는다.");
      // wrangler `--command` 는 세미콜론 뒤 문장도 돌리므로 끝 세미콜론 말고는 받지 않는다.
      if (sql.replace(/;\s*$/, "").includes(";")) throw new Error("읽기 전용 D1 은 select 문장 하나만 받는다.");
      const statement = {
        bind(...values: unknown[]) {
          if (values.length > 0) throw new Error("읽기 전용 D1 은 값 묶음을 받지 않는다.");
          return statement;
        },
        async first<T = unknown>() {
          return ((await query(sql))[0] ?? null) as T | null;
        },
        async run<T = unknown>() {
          return { results: (await query(sql)) as T[], meta: { changes: 0 } };
        },
      };
      return statement;
    },
    async batch() {
      throw new Error("읽기 전용 D1 은 batch 를 받지 않는다.");
    },
  };
}
