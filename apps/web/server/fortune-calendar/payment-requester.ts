import "server-only";

/**
 * 기존 결제 대행사 클라이언트에 붙이는 포트의 스텁이다 (ADR-0006 6절 `payment-requester.ts`). TASK-7 이 채운다.
 * 테스트가 모듈을 바꿔 끼우는 지점이기도 하다.
 *
 * Source 배치 확인(impl 문서 N절 행 5·22·23):
 *   - 기존 결제 시작은 구매 행을 만들지 않는다. 포트원 모드의 `prepare` 는 `paymentId = crypto.randomUUID()` 와 결제창 값만 돌려준다 (`lib/purchase.ts:117-135,149-184`).
 *     새 3상품은 `startPeriodPurchase` 가 행을 만들고 그 id 를 `paymentId` 로 쓴다. 행 id 8글자 base64url 은 `PAYMENT_ID_PATTERN` 을 통과한다.
 *   - 미확인: 포트원이 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지는 저장소 안에 근거가 없다 (impl 문서 미결 사안 1).
 *   - 시험에서 바꿔 끼울 자리는 `@/lib/purchase` 의 `paymentAdapter` 대체 또는 `confirmPortonePayment({ fetchImpl })` 다.
 *
 * `CheckoutRequest` 는 ADR 의 네 칸(`orderId`·`amount`·`orderName`·`redirect`) 이 아니라 기존 `PaymentCheckout` 여섯 칸에 `orderId` 를 더한 꼴이다 (impl 문서 A4).
 */

import type { PaymentCheckout } from "@/lib/purchase";

/** `orderId` 는 `paymentId` 와 같은 값이다. 결제 확인 전 구매 행 id 다. */
export type CheckoutRequest = PaymentCheckout & { orderId: string };

export interface PaymentRequester {
  /** 단건 결제 요청 한 번이다. 빌링키·정기 결제 메서드가 없다 (AC-fortune-calendar-005). */
  requestSinglePayment(input: { orderId: string; amount: number; orderName: string; returnPath: string }): Promise<CheckoutRequest>;
}

export function getPaymentRequester(): PaymentRequester {
  return {
    requestSinglePayment: async (input) => ({
      storeId: "",
      channelKey: "",
      paymentId: input.orderId,
      orderName: input.orderName,
      totalAmount: input.amount,
      customData: "",
      orderId: input.orderId,
    }),
  };
}
