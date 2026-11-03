import { describe, expect, it } from "vitest";

import { formatRefundOutcome as formatByTs } from "../../apps/web/server/refund/run-refund";
import { formatRefundOutcome } from "./refund-output.mjs";

// 실행 환경이 UTC 여도 한국 시각(+09:00)으로 적는지 본다. 로컬 시간대 함수를 쓰면 +09:00 이 어긋난다.
process.env.TZ = "UTC";

// 결과 네 변형(환불·열람 거절·기간 거절·오류)을 TS 정본과 .mjs 사본에 같이 넣어 줄 배열이 엄격히 같은지 본다.
// 시각에는 밀리초와 한국 날짜가 UTC 날짜와 달라지는 값을 넣어, 밀리초를 버리고 +9시간으로 읽는 식도 함께 묶는다.
// firstLine 은 ADR-0002 2절이 정한 첫 줄(실행 시각), secondLine 은 그 뒤에 오는 결과 줄이다.
// 두 구현이 같이 틀어져도 같다고 나오는 일을 막는다.
const cases = [
  {
    name: "환불 결과는 TS 정본과 같은 줄을 낸다",
    firstLine: "실행 시각: 2026-11-03T05:30:44+09:00",
    secondLine: "환불: 전액 9900원 취소 요청함",
    result: {
      outcome: "refunded",
      purchaseId: "p-1",
      ranAt: new Date("2026-11-02T20:30:44.321Z"),
      amount: 9900,
      refundedAt: new Date("2026-11-02T20:30:45.678Z"),
      inquiryAt: new Date("2026-11-02T05:00:00Z"),
    },
  },
  {
    name: "열람 거절은 TS 정본과 같은 줄을 낸다",
    firstLine: "실행 시각: 2026-11-02T12:30:00+09:00",
    secondLine: "거절: 열람함",
    result: {
      outcome: "rejected",
      purchaseId: "p-1",
      ranAt: new Date("2026-11-02T03:30:00.500Z"),
      decision: { kind: "reject", reason: "opened", openedAt: new Date("2026-11-02T03:00:00.999Z") },
    },
  },
  {
    // 결제 확인 한국 날짜가 11월 2일이라 기간 끝은 11월 10일 0시(한국 시각)이고 마지막 시각은 그 1초 앞이다.
    name: "기간 거절은 TS 정본과 같은 줄을 낸다",
    firstLine: "실행 시각: 2026-11-10T00:00:02+09:00",
    secondLine: "거절: 기간 지남",
    result: {
      outcome: "rejected",
      purchaseId: "p-1",
      ranAt: new Date("2026-11-09T15:00:02.250Z"),
      decision: {
        kind: "reject",
        reason: "window_expired",
        paymentConfirmedAt: new Date("2026-11-02T01:00:00Z"),
        windowEndsAt: new Date("2026-11-09T15:00:00Z"),
        windowLastSecond: new Date("2026-11-09T14:59:59Z"),
        inquiryAt: new Date("2026-11-09T15:00:00.001Z"),
      },
    },
  },
  {
    // 오류 코드마다 줄 꼴이 갈리지 않고 메시지와 코드를 그대로 옮긴다. 따옴표가 든 메시지로 JSON 이스케이프까지 본다.
    name: "오류 결과는 TS 정본과 같은 줄을 낸다",
    firstLine: "실행 시각: 2026-11-02T17:30:00+09:00",
    secondLine: '오류: 결제 대행사가 "취소 불가" 로 답했다',
    result: {
      outcome: "error",
      purchaseId: "p-1",
      ranAt: new Date("2026-11-02T08:30:00Z"),
      code: "cancel_failed",
      message: '결제 대행사가 "취소 불가" 로 답했다',
    },
  },
  {
    // 199 센트는 1.99 달러다. 센트가 한 자리(5)인 사례는 아래 별도 시험에서 본다.
    name: "달러 환불 결과는 TS 정본과 같은 줄을 낸다",
    firstLine: "실행 시각: 2026-11-03T05:30:44+09:00",
    secondLine: "환불: 전액 US$1.99 취소 요청함",
    result: {
      outcome: "refunded",
      purchaseId: "p-2",
      ranAt: new Date("2026-11-02T20:30:44.321Z"),
      amount: 199,
      currency: "USD",
      refundedAt: new Date("2026-11-02T20:30:45.678Z"),
      inquiryAt: new Date("2026-11-02T05:00:00Z"),
    },
  },
];

describe("환불 결과 출력 사본", () => {
  for (const { name, firstLine, secondLine, result } of cases) {
    it(name, () => {
      const lines = formatRefundOutcome(result);

      expect(lines).toEqual(formatByTs(result));
      expect(lines[0]).toBe(firstLine);
      expect(lines[1]).toBe(secondLine);
    });
  }

  it("센트가 한 자리인 달러 환불은 센트를 두 자리로 채워 적고 TS 정본과 같은 줄을 낸다", () => {
    const result = {
      outcome: "refunded",
      purchaseId: "p-3",
      ranAt: new Date("2026-11-02T20:30:44Z"),
      amount: 205,
      currency: "USD",
      refundedAt: new Date("2026-11-02T20:30:45Z"),
      inquiryAt: new Date("2026-11-02T05:00:00Z"),
    };

    const lines = formatRefundOutcome(result);

    expect(lines).toEqual(formatByTs(result));
    expect(lines[1]).toBe("환불: 전액 US$2.05 취소 요청함");
    expect(JSON.parse(lines[4])).toMatchObject({ amount: 205, currency: "USD" });
  });
});
