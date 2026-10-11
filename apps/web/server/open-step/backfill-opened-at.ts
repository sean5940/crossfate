/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 배포 전에 결제가 확인된 구매에 열람 시각을 채운다.
 *
 * 열어보기 단계가 생기기 전에 결제한 구매는 이미 본문을 볼 수 있었으므로 열람한 것으로
 * 본다. `store.backfillOpenedAt` 에 배포 시각을 넘겨 바뀐 행 수를 돌려받는다.
 *
 * 이 파일은 스텁이다. 저장소를 부르지 않고 항상 `{ updated: 0 }` 을 돌려준다.
 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";

export async function backfillOpenedAt(
  deployedAt: Date,
  deps: { store: PurchaseStore },
): Promise<{ updated: number }> {
  return { updated: 0 };
}
