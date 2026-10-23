import { describe, expect, it } from "vitest";

import { RefundInputError } from "@/server/refund/decide-refund";
import { exitCodeOf, formatRefundOutcome, parseInquiryAt } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

// 실행 환경이 UTC 여도 한국 시각(+09:00)으로 적는지 본다. 로컬 시간대 함수를 쓰면 +09:00 이 어긋난다.
process.env.TZ = "UTC";

type ErrorCode = Extract<RefundRunResult, { outcome: "error" }>["code"];

// 던져야 할 호출에서 던진 값을 꺼낸다. 던지지 않으면 undefined 라 첫 단언에서 실패한다.
function thrownBy(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("문의 접수 시각 읽기", () => {
  // 오프셋 없는 값을 실행 환경의 시간대로 채워 읽으면 서버마다 다른 순간이 된다.
  // 달력에 없는 날을 다음 달로 굴려 읽으면 오타가 조용히 다른 날짜로 통과한다.
  const malformed = [
    { name: "오프셋이 없는 시각은", raw: "2026-11-02T14:00:00" },
    { name: "달력에 없는 날짜는", raw: "2026-02-30T10:00:00+09:00" },
  ];

  for (const { name, raw } of malformed) {
    it(`${name} inquiry_without_offset 으로 던지고 메시지에 받은 값이 있다`, () => {
      const error = thrownBy(() => parseInquiryAt(raw));

      expect(error).toBeInstanceOf(RefundInputError);
      expect((error as RefundInputError).code).toBe("inquiry_without_offset");
      expect((error as RefundInputError).message).toContain(raw);
    });
  }

  it("오프셋이 있는 시각은 같은 순간의 Date 로 읽는다", () => {
    expect(parseInquiryAt("2026-11-02T14:00:00+09:00")).toEqual(new Date("2026-11-02T05:00:00Z"));
  });
});

// 실행 시각은 환불 시각보다 2초 앞선다. 두 시각을 헷갈려 적으면 첫 줄 단언이 잡는다.
const REFUNDED: RefundRunResult = {
  outcome: "refunded",
  purchaseId: "p-1",
  ranAt: new Date("2026-11-02T08:29:58Z"),
  amount: 9900,
  refundedAt: new Date("2026-11-02T08:30:00Z"),
  inquiryAt: new Date("2026-11-02T05:00:00Z"),
};

const OPENED_REJECTION: RefundRunResult = {
  outcome: "rejected",
  purchaseId: "p-1",
  ranAt: new Date("2026-11-02T08:30:00Z"),
  decision: { kind: "reject", reason: "opened", openedAt: new Date("2026-11-02T03:00:00Z") },
};

// 결제 확인 한국 날짜가 11월 2일이라 기간 끝은 11월 10일 0시(한국 시각)다. 문의가 그 정각에 접수됐다.
const EXPIRED_REJECTION: RefundRunResult = {
  outcome: "rejected",
  purchaseId: "p-1",
  ranAt: new Date("2026-11-09T15:00:02Z"),
  decision: {
    kind: "reject",
    reason: "window_expired",
    paymentConfirmedAt: new Date("2026-11-02T01:00:00Z"),
    windowEndsAt: new Date("2026-11-09T15:00:00Z"),
    windowLastSecond: new Date("2026-11-09T14:59:59Z"),
    inquiryAt: new Date("2026-11-09T15:00:00Z"),
  },
};

const CANCEL_FAILED: RefundRunResult = {
  outcome: "error",
  purchaseId: "p-1",
  ranAt: new Date("2026-11-02T08:30:00Z"),
  code: "cancel_failed",
  message: "결제 대행사가 취소를 거절했다",
};

describe("환불 결과 출력", () => {
  // 사람이 읽는 줄의 시각이 JSON 에 다른 값으로 들어가거나 빠지면 운영자가 두 줄을 대조할 수 없다.
  // 그래서 줄과 JSON 의 기대값을 따로 적어 둘 다 맞는지 본다.
  const cases: { name: string; result: RefundRunResult; lines: string[]; json: Record<string, unknown> }[] = [
    {
      name: "환불 결과는 실행 시각·환불·환불 시각·문의 접수 시각 줄 뒤에 JSON 한 줄이 붙는다",
      result: REFUNDED,
      lines: [
        "실행 시각: 2026-11-02T17:29:58+09:00",
        "환불: 전액 9900원 취소 요청함",
        "환불 시각: 2026-11-02T17:30:00+09:00",
        "문의 접수 시각: 2026-11-02T14:00:00+09:00",
      ],
      json: {
        outcome: "refunded",
        purchaseId: "p-1",
        ranAt: "2026-11-02T17:29:58+09:00",
        amount: 9900,
        refundedAt: "2026-11-02T17:30:00+09:00",
        inquiryAt: "2026-11-02T14:00:00+09:00",
      },
    },
    {
      name: "열람 거절은 실행 시각·거절 사유·열람 시각 줄 뒤에 JSON 한 줄이 붙는다",
      result: OPENED_REJECTION,
      lines: ["실행 시각: 2026-11-02T17:30:00+09:00", "거절: 열람함", "열람 시각: 2026-11-02T12:00:00+09:00"],
      json: { outcome: "rejected", purchaseId: "p-1", ranAt: "2026-11-02T17:30:00+09:00", reason: "opened", openedAt: "2026-11-02T12:00:00+09:00" },
    },
    {
      name: "기간 거절은 실행 시각·거절 사유·결제 확인·환불 기간 마지막·문의 접수 시각 줄 뒤에 JSON 한 줄이 붙는다",
      result: EXPIRED_REJECTION,
      lines: [
        "실행 시각: 2026-11-10T00:00:02+09:00",
        "거절: 기간 지남",
        "결제 확인 시각: 2026-11-02T10:00:00+09:00",
        "환불 기간 마지막 시각: 2026-11-09T23:59:59+09:00",
        "문의 접수 시각: 2026-11-10T00:00:00+09:00",
      ],
      json: {
        outcome: "rejected",
        purchaseId: "p-1",
        ranAt: "2026-11-10T00:00:02+09:00",
        reason: "window_expired",
        paymentConfirmedAt: "2026-11-02T10:00:00+09:00",
        windowLastSecond: "2026-11-09T23:59:59+09:00",
        inquiryAt: "2026-11-10T00:00:00+09:00",
      },
    },
    {
      name: "오류 결과는 실행 시각·오류 줄 뒤에 코드와 메시지를 담은 JSON 한 줄이 붙는다",
      result: CANCEL_FAILED,
      lines: ["실행 시각: 2026-11-02T17:30:00+09:00", "오류: 결제 대행사가 취소를 거절했다"],
      json: {
        outcome: "error",
        purchaseId: "p-1",
        ranAt: "2026-11-02T17:30:00+09:00",
        code: "cancel_failed",
        message: "결제 대행사가 취소를 거절했다",
      },
    },
  ];

  for (const { name, result, lines, json } of cases) {
    it(name, () => {
      const output = formatRefundOutcome(result);

      expect(output.slice(0, -1)).toEqual(lines);
      expect(JSON.parse(output[output.length - 1] ?? "")).toEqual(json);
    });
  }
});

describe("환불 결과의 종료 코드", () => {
  it("환불 결과는 0 이다", () => {
    expect(exitCodeOf(REFUNDED)).toBe(0);
  });

  it("열람 거절과 기간 거절은 2 이다", () => {
    expect(exitCodeOf(OPENED_REJECTION)).toBe(2);
    expect(exitCodeOf(EXPIRED_REJECTION)).toBe(2);
  });

  // 옛 스크립트는 취소 실패 3, 기록 실패 4 를 따로 냈다. 이제 오류는 어떤 코드든 1 이다.
  it("어떤 오류 코드든 1 이다", () => {
    const codes: ErrorCode[] = [
      "not_confirmed",
      "already_refunded",
      "inquiry_before_confirmation",
      "inquiry_in_future",
      "inquiry_without_offset",
      "not_found",
      "cancel_failed",
      "record_failed",
      "claim_in_progress",
    ];

    for (const code of codes) {
      expect(exitCodeOf({ outcome: "error", purchaseId: "p-1", ranAt: new Date("2026-11-02T08:30:00Z"), code, message: "" }), code).toBe(1);
    }
  });
});
