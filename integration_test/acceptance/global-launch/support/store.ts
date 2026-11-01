/**
 * 구매 만들기와 나라 표 곱하기 도우미다.
 *
 * 엑심베이 구매가 필요한 시험은 `makeEximbayPurchase` 를 쓴다. 저장소에 행을 직접 만든다.
 * `sale-screens` 는 페이지 모듈을 통째로 불러와 대체 줄이 없는 파일이 수집 단계에서 깨지므로 여기서 불러오지 않는다.
 *
 * apps/web 의 타입은 `import type` 으로 가져온다.
 */

import { expect } from "vitest";

import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { found } from "../../open-to-unlock/support/assert-helpers";

let eximbayPaymentSeq = 0;

/**
 * 결제 확인 전 엑심베이 구매(USD 199)를 저장소에 직접 만들어 기록을 돌려준다.
 * 2026-11-01 부터 판매 제안은 해외 접속에도 엑심베이 갈래를 내지 않아(국내 채널 원화 2,900원) 결제 시작으로는 이 행이 생기지 않는다.
 * 이미 만들어진 엑심베이 구매의 대조(`settleEximbayPayment`)는 남아 있어 그 시험이 이 도우미로 행을 만든다.
 */
export async function makeEximbayPurchase(
  store: MemoryPurchaseStore,
  product: PremiumProduct,
  subjectId: string,
): Promise<PurchaseRecord> {
  const created = await store.createPending(
    { product, subjectId, paymentKey: `pay-eximbay-${++eximbayPaymentSeq}`, payChannel: "eximbay", currency: "USD", amount: 199 },
    new Date("2026-10-01T00:00:00.000Z"),
  );
  expect(created.payChannel, "엑심베이 구매 기록").toBe("eximbay");
  return found(store.snapshot(created.id), `구매 기록 ${created.id}`);
}

/** 나라 × 화면 언어 × 상품 조합을 펼친다. 나라 표는 시험이 독립으로 적은 것을 넘긴다. */
export function crossCombos(
  countries: readonly string[],
  locales: readonly ("en" | "ko")[],
  products: readonly PremiumProduct[],
): { country: string; locale: "en" | "ko"; product: PremiumProduct }[] {
  return countries.flatMap((country) => locales.flatMap((locale) => products.map((product) => ({ country, locale, product }))));
}
