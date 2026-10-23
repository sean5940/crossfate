// @vitest-environment node
/**
 * 환불 스크립트 출력이 어떤 결과든 첫 줄에 실행 시각을 적는지 확인한다. 그 값이 판정에 쓰이지 않는지도 함께 본다.
 * 환불·거절·오류 세 갈래를 같은 시계 R 로 실행해 결과의 실행 시각(ranAt)과 출력의 첫 줄과 마지막 JSON 줄을 읽는다.
 * 거절 갈래는 시계만 사흘 뒤로 바꿔 한 번 더 실행한다. 바뀌는 것이 실행 시각뿐이고 판정은 그대로여야 한다.
 * 마지막 JSON 줄은 ranAt 키 이름까지 본다. 다른 출력 시험은 키 이름을 보지 않는다.
 */

import { expect, it } from "vitest";

import { formatKst, formatRefundOutcome } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

import { found, jsonLine } from "./support/assert-helpers";
import { decisionOf, okValue, refundWorld } from "./support/refund-harness";
import { makePurchaseRecord, openedPurchase, unconfirmedPurchase } from "./support/purchase-rows";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";

const RAN_AT = plus(C, { hours: 20 });
const INQUIRY_AT = plus(C, { hours: 10 });
const OPENED_AT = plus(C, { hours: 2 });

const FIRST_LINE = "실행 시각: 2026-11-03T06:00:00+09:00";
const FIRST_LINE_THREE_DAYS_LATER = "실행 시각: 2026-11-06T06:00:00+09:00";
const WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** 마지막 JSON 줄의 ranAt 값이다. JSON 객체가 아니면 assertion 실패를 낸다. */
function ranAtInJson(lines: readonly string[]): unknown {
  const parsed = jsonLine(lines);
  expect(parsed !== null && typeof parsed === "object", "마지막 JSON 줄이 객체여야 한다").toBe(true);
  return (parsed as { ranAt?: unknown }).ranAt;
}

/** 오프셋이 붙은 시각 문자열이라고 단언하고 그 시각을 밀리초로 돌려준다. */
function instantOf(value: unknown, what: string): number {
  expect(typeof value, `${what} 은 문자열이어야 한다`).toBe("string");
  expect(WITH_OFFSET.test(value as string), `${what} 에 오프셋이 붙어 있어야 한다: ${String(value)}`).toBe(true);
  return new Date(value as string).getTime();
}

function rejectedPurchase() {
  return openedPurchase(OPENED_AT, { id: "purchase-opened", paymentKey: "payment-opened" });
}

it("TC-open-to-unlock-055 환불 스크립트 출력은 결과마다 첫 줄에 실행 시각을 적고 그 값은 판정에 쓰이지 않는다", async () => {
  expect(formatKst(RAN_AT), "실행 시각 R 의 한국 시각 표기").toBe("2026-11-03T06:00:00+09:00");

  const refundBranch = refundWorld(makePurchaseRecord({ id: "purchase-refund", paymentKey: "payment-refund" }));
  const rejectBranch = refundWorld(rejectedPurchase());
  const errorBranch = refundWorld(unconfirmedPurchase({ id: "purchase-unconfirmed", paymentKey: "payment-unconfirmed" }));
  const refunded = okValue(await refundBranch.run(INQUIRY_AT, RAN_AT), "열지 않은 구매의 runRefund");
  const rejected = okValue(await rejectBranch.run(INQUIRY_AT, RAN_AT), "열람한 구매의 runRefund");
  const errored = okValue(await errorBranch.run(INQUIRY_AT, RAN_AT), "결제 확인 전 구매의 runRefund");

  expect(
    [refunded.outcome, rejected.outcome, errored.outcome],
    "세 구매는 차례로 환불·거절·오류 갈래로 끝나야 한다",
  ).toEqual(["refunded", "rejected", "error"]);

  const branches: ReadonlyArray<readonly [string, RefundRunResult]> = [
    ["환불", refunded],
    ["거절", rejected],
    ["오류", errored],
  ];
  for (const [name, result] of branches) {
    const ranAt = found(result.ranAt, `${name} 결과의 실행 시각`);
    expect(ranAt, `${name} 결과의 실행 시각은 Date 여야 한다`).toBeInstanceOf(Date);
    expect(ranAt.getTime(), `${name} 결과의 실행 시각은 시계가 돌려준 R 이다`).toBe(RAN_AT.getTime());
  }

  for (const [name, result] of branches) {
    const lines = formatRefundOutcome(result);
    expect(lines[0], `${name} 출력의 첫 줄은 실행 시각이다`).toBe(FIRST_LINE);
    expect(instantOf(ranAtInJson(lines), `${name} 출력 JSON 줄의 ranAt`), `${name} 출력 JSON 줄의 ranAt 은 R 과 같은 시각이다`).toBe(
      RAN_AT.getTime(),
    );
  }

  const later = plus(RAN_AT, { days: 3 });
  const rejectedLater = okValue(await refundWorld(rejectedPurchase()).run(INQUIRY_AT, later), "시계를 사흘 뒤로 바꾼 거절 실행");
  const laterLines = formatRefundOutcome(rejectedLater);
  const rejectedLines = formatRefundOutcome(rejected);

  expect(rejectedLater.ranAt.getTime(), "시계를 바꾼 실행의 실행 시각은 R 에서 사흘 뒤다").toBe(later.getTime());
  expect(laterLines[0], "시계를 바꾼 실행의 첫 줄은 바뀐 실행 시각이다").toBe(FIRST_LINE_THREE_DAYS_LATER);
  expect(instantOf(ranAtInJson(laterLines), "시계를 바꾼 실행 JSON 줄의 ranAt"), "JSON 줄의 ranAt 도 바뀐 시각이다").toBe(later.getTime());
  expect(rejectedLater.outcome, "시계를 바꿔도 거절은 거절이다").toBe(rejected.outcome);
  expect(decisionOf(rejectedLater), "시계를 바꿔도 거절 근거는 앞 실행과 같다").toEqual(decisionOf(rejected));
  expect(laterLines.slice(1, -1), "첫 줄과 JSON 줄을 뺀 사람이 읽는 줄은 앞 실행과 같다").toEqual(rejectedLines.slice(1, -1));
});
