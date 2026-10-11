/**
 * 결제 대행사에 결제 취소를 요청하는 포트.
 *
 * `cancel` 은 결제 아이디(`paymentKey`)와 금액과 사유를 받아 취소가 끝났는지 알려 준다.
 * 실패하면 사유 문장을 `message` 에 담는다. 구현은 기존 결제 대행사 클라이언트에 붙인다.
 *
 * 이 파일은 스텁이다. `getPaymentCanceller()` 가 돌려주는 `cancel` 은 대행사를 부르지
 * 않고 항상 실패(`ok: false`)와 빈 `message` 를 돌려준다. 연결되기 전에 불려도 취소가
 * 나가지 않는다.
 */

export interface PaymentCanceller {
  cancel(input: {
    paymentKey: string;
    amount: number;
    reason: string;
  }): Promise<{ ok: true } | { ok: false; message: string }>;
}

export function getPaymentCanceller(): PaymentCanceller {
  return {
    cancel: async () => ({ ok: false, message: "" }),
  };
}
