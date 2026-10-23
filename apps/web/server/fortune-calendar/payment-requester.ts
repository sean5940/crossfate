import "server-only";

/**
 * 기존 결제 대행사 설정에 붙이는 단건 결제 요청 포트다 (ADR-0006 6절 `payment-requester.ts`).
 * 테스트가 모듈을 바꿔 끼우는 지점이기도 하다. 결제창 값을 만들어 돌려줄 뿐 외부 호출(`fetch`)은 하지 않는다.
 *
 * Source 배치 확인(impl 문서 N절 행 5·22·23):
 *   - 기존 결제 시작은 구매 행을 만들지 않는다. 포트원 모드의 `prepare` 는 `paymentId = crypto.randomUUID()` 와 결제창 값만 돌려준다 (`lib/purchase.ts:117-135,149-184`).
 *     새 3상품은 `startPeriodPurchase` 가 행을 만들고 그 id 를 `paymentId` 로 쓴다. 행 id 8글자 base64url 은 `PAYMENT_ID_PATTERN` 을 통과한다.
 *   - 포트원이 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지는 공식 문서로 판단했다.
 *     포트원 V2 인증 결제 연동 가이드(https://developers.portone.io/opi/ko/integration/start/v2/checkout?v=v2)의
 *     "같은 paymentId에 대해 여러 번의 결제 시도가 가능하나, 최종적으로 결제에 성공하는 것은 단 한 번만 가능합니다." 구절이 근거다.
 *     검색 결과 스니펫으로만 확인했고 원문 페이지는 아직 직접 열어 보지 않았다.
 *     그래서 같은 기간에 다시 쓰는 결제 확인 전 행의 id 를 주문 id 로 다시 보내도 된다고 보았다.
 *     원문이 반대로 확인되면 저장소의 reused 갈래와 `startPeriodPurchase` 를 되돌려야 한다.
 *   - 시험에서 바꿔 끼울 자리는 `@/lib/purchase` 의 `paymentAdapter` 대체 또는 `confirmPortonePayment({ fetchImpl })` 다.
 *   - 포트원 모드만 결제창 값을 채운다. 개발용·설정 불완전 모드는 원인을 밝힌 오류를 던진다 (결제한 척하지 않는다).
 *
 * `CheckoutRequest` 는 ADR 의 네 칸(`orderId`·`amount`·`orderName`·`redirect`) 이 아니라 기존 `PaymentCheckout` 여섯 칸에 `orderId` 를 더한 꼴이다 (impl 문서 A4).
 */

import { readPaymentConfig } from "@/lib/payment/env";
import type { PaymentCheckout } from "@/lib/purchase";

const ASCII_PAYMENT_ID = /^[\x21-\x7e]+$/;

/** `orderId` 는 `paymentId` 와 같은 값이다. 결제 확인 전 구매 행 id 다. */
export type CheckoutRequest = PaymentCheckout & { orderId: string };

export interface PaymentRequester {
  /** 단건 결제 요청 한 번이다. 빌링키·정기 결제 메서드가 없다 (AC-fortune-calendar-005). */
  requestSinglePayment(input: { orderId: string; amount: number; orderName: string; returnPath: string }): Promise<CheckoutRequest>;
}

export function getPaymentRequester(): PaymentRequester {
  return {
    requestSinglePayment: async (input) => {
      if (!ASCII_PAYMENT_ID.test(input.orderId)) {
        throw new Error("주문 id 는 ASCII 문자만 쓸 수 있다");
      }
      const config = readPaymentConfig();
      if (config.mode === "dev") {
        throw new Error("개발용 결제 모드에서는 단건 결제창 값을 만들지 않는다");
      }
      if (config.mode === "misconfigured") {
        throw new Error(`결제 설정이 불완전하다: ${config.missing.join(", ")}`);
      }
      return {
        storeId: config.storeId,
        channelKey: config.channelKey,
        paymentId: input.orderId,
        orderName: input.orderName,
        totalAmount: input.amount,
        customData: "",
        orderId: input.orderId,
      };
    },
  };
}
