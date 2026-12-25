/**
 * 결과·궁합·그룹을 지울 때 그 주소의 주간 열람 줄(`weekly_views`)을 함께 지우는 문장이다.
 * 대상 행을 지우는 batch 안에서 그 행보다 먼저 친다. 대상이 사라진 뒤에는 어느 열람 줄이 그 것인지 고를 수 없다.
 *
 * worker.ts 의 예약 작업이 따라 읽으므로 `@/` 별칭으로 값을 가져오지 않는다.
 */

import type { D1Database } from "@/lib/db/d1";

import type { ViewKind } from "./weekly-views";

/** `idsSql` 은 지울 대상 아이디를 고르는 select 이거나 자리표시(`?`) 하나다. `bind` 는 그 자리에 묶을 값이다. */
export function deleteWeeklyViewsStatement(
  db: D1Database,
  kind: ViewKind,
  idsSql: string,
  bind: readonly unknown[],
): ReturnType<D1Database["prepare"]> {
  return db.prepare(`delete from weekly_views where kind = ? and target_id in (${idsSql})`).bind(kind, ...bind);
}
