/**
 * 결제 취소와 리포트 접근 판정의 시험용 대역이다.
 *
 * `countingCanceller` 는 `cancel` 을 부른 값을 `calls` 에 순서대로 남긴다. 결과를 안 주면 성공을 돌려준다.
 * 환불 시험은 `calls.length` 로 결제 취소가 몇 번 일어났는지 본다.
 * `allowAllAccess` 는 어떤 요청에도 볼 수 있다고 답하고 `denyAllAccess` 는 볼 수 없다고 답한다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReportAccess } from "@/server/open-step/report-access";
import type { PaymentCanceller } from "@/server/refund/payment-canceller";

type CancelInput = Parameters<PaymentCanceller["cancel"]>[0];
type CancelResult = Awaited<ReturnType<PaymentCanceller["cancel"]>>;

export function countingCanceller(result: CancelResult = { ok: true }): { canceller: PaymentCanceller; calls: CancelInput[] } {
  const calls: CancelInput[] = [];
  const canceller: PaymentCanceller = {
    cancel: async (input) => {
      calls.push(input);
      return result;
    },
  };
  return { canceller, calls };
}

export const allowAllAccess: ReportAccess = { canView: async () => true };

export const denyAllAccess: ReportAccess = { canView: async () => false };
