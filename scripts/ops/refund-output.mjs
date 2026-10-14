/**
 * 환불 스크립트의 결과 출력 줄: 사람이 읽는 줄 뒤에 같은 내용의 JSON 한 줄을 붙인다.
 * 네트워크와 파일을 만지지 않는 순수 모듈이다. 의존성이 없어 `node` 로 바로 import 할 수 있다.
 *
 * .mjs 는 TS 를 import 할 수 없어 따로 썼다. TS 정본은 apps/web/server/refund/run-refund.ts 의
 * `formatRefundOutcome` 이고 시각 표기 정본 `formatKst` 는 apps/web/server/time.ts 다.
 * 한쪽을 고치면 다른 쪽도 본다. refund-output.test.mjs 가 두 구현의 출력을 줄 단위로 견준다.
 *
 * 아래 `formatKst` 는 time.ts 의 사본이다. refund-decision.mjs 가 같은 식의 사본을 내보내면 하나로 합칠 수 있다.
 */

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 'YYYY-MM-DDTHH:mm:ss+09:00' 꼴로 쓴다. 밀리초는 버린다. */
function formatKst(date) {
  return `${new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 19)}+09:00`;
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
        `환불: 전액 ${result.amount}원 취소 요청함`,
        `환불 시각: ${refundedAt}`,
        `문의 접수 시각: ${inquiryAt}`,
        JSON.stringify({ outcome: result.outcome, purchaseId: result.purchaseId, ranAt, amount: result.amount, refundedAt, inquiryAt }),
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
