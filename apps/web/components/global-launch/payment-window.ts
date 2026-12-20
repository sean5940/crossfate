// 시그니처는 ADR-0012 6절 그대로. 포트원 브라우저 SDK 로 결제창을 여는 어댑터다.
import { loadPortOne } from "@/components/payment/portone-loader";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export type PaymentWindowResult =
  | { kind: "paid"; paymentId: string }
  | { kind: "failed"; code: string }
  | { kind: "cancelled" };

export interface PaymentWindowOpener {
  open(params: PortOneCheckoutParams): Promise<PaymentWindowResult>;
}

// 손님이 결제창을 닫았을 때 포트원이 주는 코드다(period-return-route.test.ts 가 쓰는 값과 같다).
const CANCELED_CODE = "PAY_PROCESS_CANCELED";

export function getPaymentWindowOpener(): PaymentWindowOpener {
  return {
    async open(params) {
      // 결제창 스크립트는 브라우저 전용이라 결제창을 열 때 처음 불러온다(npm 패키지는 번들에 싣지 않는다).
      const PortOne = await loadPortOne();
      const response = await PortOne.requestPayment({
        storeId: params.storeId,
        channelKey: params.channelKey,
        paymentId: params.paymentId,
        orderName: params.orderName,
        totalAmount: params.totalAmount,
        currency: params.currency,
        payMethod: params.payMethod ?? "CARD",
        locale: params.locale,
        customer: params.customer,
        customData: params.customData === "" ? undefined : JSON.parse(params.customData),
        redirectUrl: `${location.origin}${params.redirectUrl}`,
      });
      // 응답이 없으면 모바일 결제창으로 이동한 것이다. 복귀 라우트가 이어받으므로 결과를 내지 않는다.
      if (!response) return new Promise<PaymentWindowResult>(() => {});
      if (response.code === undefined) return { kind: "paid", paymentId: response.paymentId };
      return response.code === CANCELED_CODE ? { kind: "cancelled" } : { kind: "failed", code: response.code };
    },
  };
}
