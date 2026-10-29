/**
 * 구매 만들기와 나라 표 곱하기 도우미다.
 *
 * 스텁 `startCheckoutForTest` 는 `ready` 를 내지 않는다. 구매가 필요한 시험은 `makeEximbayPurchase` 를 쓴다.
 * 이 도우미가 `status === 'ready'` 를 먼저 단언한 뒤 구매 기록을 읽으므로 값이 없어 TypeError 가 나지 않고 assertion 으로 실패한다.
 * 결제 시작 함수는 인자로 받는다. `sale-screens` 는 페이지 모듈을 통째로 불러와 대체 줄이 없는 파일이 수집 단계에서 깨진다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다.
 */

import { expect } from "vitest";

import type { startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { found } from "../../open-to-unlock/support/assert-helpers";

/** 엑심베이 구매(US 접속 en)를 만들어 기록을 돌려준다. `ready` 가 아니면 assertion 실패다. */
export async function makeEximbayPurchase(
  start: typeof startCheckoutForTest,
  store: MemoryPurchaseStore,
  product: PremiumProduct,
  subjectId: string,
): Promise<PurchaseRecord> {
  const result = await start({ product, subjectId, locale: "en", country: "US" }, store);
  expect(result.status, "US 접속 en 결제 시작이 ready 여야 구매 기록을 읽는다").toBe("ready");
  const purchaseId = result.status === "ready" ? result.purchaseId : "";
  return found(store.snapshot(purchaseId), `구매 기록 ${purchaseId}`);
}

/** 나라 × 화면 언어 × 상품 조합을 펼친다. 나라 표는 시험이 독립으로 적은 것을 넘긴다. */
export function crossCombos(
  countries: readonly string[],
  locales: readonly ("en" | "ko")[],
  products: readonly PremiumProduct[],
): { country: string; locale: "en" | "ko"; product: PremiumProduct }[] {
  return countries.flatMap((country) => locales.flatMap((locale) => products.map((product) => ({ country, locale, product }))));
}
