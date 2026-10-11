/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 구매 기록 포트의 SQL 구현.
 *
 * 열람 시각 저장과 환불 처리 중 표시와 배포 때 채우기의 조건부 갱신 SQL 은 모두
 * `createSqlPurchaseStore` 한 곳에 둔다. SQL 의 자리표시는 `$1`·`$2` 꼴이고 D1
 * 어댑터가 `$n` 을 `?n` 으로 바꿔 넘긴다. `purchases` 칸과 `PurchaseRecord` 필드의
 * 대응은 `purchase-store.ts` 머리 주석에 있다.
 *
 * 이 파일은 스텁이다. `client` 를 쓰지 않고 안전한 기본값만 돌려준다. 열지 않는
 * 쪽(`not_openable`)과 환불하지 않는 쪽(`claim_in_progress`)을 골라 두어 연결되기
 * 전에 불려도 본문이 열리거나 돈이 나가지 않는다.
 *
 * `purchase-store.ts` 와는 타입으로만 엮여 있어 런타임 순환이 없다.
 */

import type { PurchaseStore } from "./purchase-store";

export interface SqlClient {
  query<R = Record<string, unknown>>(
    text: string,
    params: readonly unknown[],
  ): Promise<{ rows: R[]; rowCount: number }>;
}

export function createSqlPurchaseStore(client: SqlClient): PurchaseStore {
  return {
    findBySubject: async () => null,
    findById: async () => null,
    markOpened: async () => ({ result: "not_openable", reason: "not_confirmed" }),
    claimRefund: async () => "claim_in_progress",
    completeRefund: async () => {},
    releaseRefundClaim: async () => {},
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
  };
}

/** 시험 DB(pg-mem)에 만들 `purchases` 표. 스텁은 빈 문자열이다. */
export const PURCHASES_TABLE_DDL: string = "";
