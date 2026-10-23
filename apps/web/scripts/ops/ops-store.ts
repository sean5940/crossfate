/**
 * wrangler 로 부르는 D1 위의 구매 저장소다. 운영 스크립트 셋이 쓰는 두 메서드만 낸다. 열람 시각 채우기와 구매 시각 목록이다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/ops/<이름>.ts`). Node 는 타입만 지우고 돌리므로
 * 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다. 타입만 가져올 때는 `import type` 으로 적는다.
 * `purchase-store.ts` 에서는 타입만 가져온다. 값으로 가져오면 `@/lib/db` 를 거쳐 Cloudflare 컨텍스트까지 끌려온다.
 *
 * SQL 두 문장은 `apps/web/server/purchases/d1-purchase-store.ts` 의 같은 이름 메서드와 조건이 같다. 한쪽을 고치면 다른 쪽도 본다.
 * 다른 점은 둘이다. wrangler 는 `?NNN` 묶음을 받지 못하므로 시각을 `toISOString()` 꼴로 SQL 문자열에 직접 넣는다.
 * wrangler 의 `query` 는 바꾼 행 수(`meta.changes`)를 돌려주지 않는다. 그래서 채우기 문장에 `returning id` 를 붙여 돌아온 행 수를 센다.
 * 이 방식은 `scripts/ops/refund-adapters.mjs` 와 같다. 돌아온 행이 바뀐 행이라는 가정은 실물로 확인하지 못했다.
 * 실물이 다르면 채우기의 행 수 세는 줄만 고친다.
 */

import { readStoredTime } from "../../server/purchases/purchase-rules.ts";
import type { PremiumProduct, PurchaseStore } from "../../server/purchases/purchase-store.ts";

/** 운영 스크립트가 쓰는 저장소 메서드 둘이다. 메모리 저장소(`createMemoryPurchaseStore`)가 그대로 맞는다. */
export type OpsStore = Pick<PurchaseStore, "backfillOpenedAt" | "listPurchaseTimes">;

/** `scripts/ops/refund-adapters.mjs` 의 `createWranglerD1()` 이 돌려주는 객체 가운데 이 파일이 쓰는 부분이다. */
export interface QueryableD1 {
  query<Row = Record<string, unknown>>(sql: string): Promise<Row[]>;
}

/** 목록 문장이 where 절로 두 상품 행만 읽으므로 상품 칸을 `PremiumProduct` 로 적는다. */
interface PurchaseTimesRow {
  product_id: PremiumProduct;
  settled: number;
  paid_at: string;
  opened_at: string | null;
  refunded_at: string | null;
  refund_claimed_at: string | null;
}

const LIST_SQL =
  "select product_id, settled, paid_at, opened_at, refunded_at, refund_claimed_at from purchases where product_id in ('luck-deep', 'match-deep');";

export function createWranglerPurchaseStore(d1: QueryableD1): OpsStore {
  return {
    backfillOpenedAt: async (deployedAt) => {
      // paid_at 은 오프셋 꼴일 수 있어 문자열이 아니라 julianday 로 시각을 견준다.
      const iso = deployedAt.toISOString();
      const rows = await d1.query(
        `update purchases set opened_at = '${iso}' where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday('${iso}') returning id;`,
      );
      return { updated: rows.length };
    },
    listPurchaseTimes: async () => {
      const rows = await d1.query<PurchaseTimesRow>(LIST_SQL);
      return rows.map((row) => ({
        product: row.product_id,
        paymentConfirmedAt: row.settled === 1 ? readStoredTime(row.paid_at) : null,
        openedAt: readStoredTime(row.opened_at),
        refundedAt: readStoredTime(row.refunded_at),
        refundClaimedAt: readStoredTime(row.refund_claimed_at),
      }));
    },
  };
}
