/**
 * 환불 스크립트의 결과 출력 줄: 사람이 읽는 줄 뒤에 같은 내용의 JSON 한 줄을 붙인다.
 * 네트워크와 파일을 만지지 않는 순수 모듈이다. 같은 폴더의 순수 모듈 refund-decision.mjs 하나만 import 하므로 `node` 로 바로 읽는다.
 *
 * .mjs 는 TS 를 import 할 수 없어 따로 썼다. TS 정본은 apps/web/server/refund/run-refund.ts 의
 * `formatRefundOutcome` 이고 시각 표기 정본 `formatKst` 는 apps/web/server/time.ts 다.
 * 한쪽을 고치면 다른 쪽도 본다. refund-output.test.mjs 가 두 구현의 출력을 줄 단위로 견준다.
 *
 * `formatKst` 는 time.ts 의 .mjs 사본인 refund-decision.mjs 의 것을 가져다 쓴다.
 * refund-run.mjs 가 맨 앞에 두는 실행 시각 줄도 이 함수로 만든다. 그래서 결과의 첫 줄과 그 줄이 어긋나지 않는다.
 */

import { formatKst } from "./refund-decision.mjs";

/**
 * 취소 금액 표기. TS 정본은 apps/web/server/payment/channel.ts 의 `formatMajorAmount` 와
 * apps/web/server/refund/run-refund.ts 의 `formatRefundAmount` 다. 한쪽을 고치면 다른 쪽도 본다.
 * 달러는 최소 단위(센트) 정수를 부동소수 나눗셈 없이 정수 나눗셈과 padStart 로 주 단위 문자열로 바꾼다.
 * 통화가 없거나 KRW 면 원 그대로다.
 * @param {number} amount
 * @param {string | undefined} currency
 * @returns {string}
 */
function formatRefundAmount(amount, currency) {
  if (currency === undefined || currency === "KRW") return `${amount}원`;
  const cents = String(amount % 100).padStart(2, "0");
  return `US$${Math.trunc(amount / 100)}.${cents}`;
}

/**
 * 결과 꼴은 TS `RefundRunResult` 와 같다(시각 칸은 `Date`). 시각은 모두 `formatKst` 문자열로 쓴다.
 * 사람이 읽는 줄에 쓴 시각은 JSON 에도 같은 값으로 든다. 어떤 결과든 첫 줄은 `실행 시각: …` 이다.
 * @param {{ outcome: "refunded" | "rejected" | "error", purchaseId: string, ranAt: Date }} result
 * @returns {string[]}
 */
export function formatRefundOutcome(result) {
  const ranAt = formatKst(result.ranAt);
  switch (result.outcome) {
    case "refunded": {
      const refundedAt = formatKst(result.refundedAt);
      const inquiryAt = formatKst(result.inquiryAt);
      return [
        `실행 시각: ${ranAt}`,
        `환불: 전액 ${formatRefundAmount(result.amount, result.currency)} 취소 요청함`,
        `환불 시각: ${refundedAt}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, amount: result.amount, currency: result.currency, refundedAt, inquiryAt }),
      ];
    }
    case "rejected": {
      const { decision } = result;
      if (decision.reason === "opened") {
        const openedAt = formatKst(decision.openedAt);
        return [
          `실행 시각: ${ranAt}`,
          "거절: 열람함",
          `열람 시각: ${openedAt}`,
          JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, reason: decision.reason, openedAt }),
        ];
      }
      const paymentConfirmedAt = formatKst(decision.paymentConfirmedAt);
      const windowLastSecond = formatKst(decision.windowLastSecond);
      const inquiryAt = formatKst(decision.inquiryAt);
      return [
        `실행 시각: ${ranAt}`,
        "거절: 기간 지남",
        `결제 확인 시각: ${paymentConfirmedAt}`,
        `환불 기간 마지막 시각: ${windowLastSecond}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({
          outcome: result.outcome,
          purchaseId: result.purchaseId,
          ranAt,
          reason: decision.reason,
          paymentConfirmedAt,
          windowLastSecond,
          inquiryAt,
        }),
      ];
    }
    case "error":
      return [
        `실행 시각: ${ranAt}`,
        `오류: ${result.message}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, code: result.code, message: result.message }),
      ];
  }
}
