// @vitest-environment node
/**
 * 환불 거절 출력(`formatRefundOutcome`)이 사유와 근거 시각을 적는지 확인한다.
 * 열람 거절과 기간 거절 두 결과를 만들어 첫 줄의 실행 시각과 사람이 읽는 줄, 마지막 JSON 줄을 본다.
 * 실행 환경의 시간대는 UTC 로 두어 한국 시각 표기가 시간대에 기대지 않음을 함께 본다.
 */

import { describe, expect, it } from "vitest";

import { formatKst, formatRefundOutcome } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

import { found, jsonLine, settle } from "./support/assert-helpers";
import { okValue, refundWorld } from "./support/refund-harness";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";

const KST_TIME = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00/g;

/** 마지막 줄이 한 줄 JSON 이고 사유와 사람이 읽는 줄에 적은 시각을 모두 담는지 본다. JSON 키 이름은 보지 않는다. */
function expectJsonCarries(lines: readonly string[], reasons: readonly [code: string, korean: string]): void {
  const serialized = JSON.stringify(jsonLine(lines));
  expect(
    reasons.some((reason) => serialized.includes(reason)),
    `JSON 줄에 사유(${reasons.join(" 또는 ")})가 있어야 한다: ${serialized}`,
  ).toBe(true);
  const humanTimes = lines.slice(0, -1).join("\n").match(KST_TIME) ?? [];
  expect(humanTimes.length, "사람이 읽는 줄에 한국 시각이 있어야 한다").toBeGreaterThan(0);
  for (const time of humanTimes) {
    expect(serialized, `JSON 줄에 ${time} 가 있어야 한다`).toContain(time);
  }
}

/** `ranAt` 이 그 실행의 시계 값이고 출력 첫 줄이 그 값을 `실행 시각: ` 으로 적었는지 본다. */
function expectRanAtFirstLine(result: RefundRunResult, lines: readonly string[], clock: Date, what: string): void {
  const ranAt = found(result.ranAt, `${what} 결과의 ranAt`);
  expect(ranAt, `${what} 결과의 ranAt 은 그 실행의 시계 값이다`).toEqual(clock);
  expect(lines[0], `${what} 출력 첫 줄`).toBe(`실행 시각: ${formatKst(ranAt)}`);
}

describe("환불 거절 출력", () => {
  it("TC-open-to-unlock-023 거절 출력은 사유와 근거 시각을 적는다", async () => {
    const openedClock = plus(C, { hours: 4 });
    const expiredClock = new Date("2026-10-09T10:00:00+09:00");
    const opened = refundWorld(openedPurchase(plus(C, { hours: 2 })));
    const expired = refundWorld(preOpenPurchase({ paymentConfirmedAt: new Date("2026-10-01T14:00:00+09:00") }));
    const openedResult = okValue(await opened.run(plus(C, { hours: 3 }), openedClock), "열람한 구매의 runRefund");
    const expiredResult = okValue(await expired.run(new Date("2026-10-09T00:00:00+09:00"), expiredClock), "기간을 넘긴 구매의 runRefund");

    const openedLines = okValue(await settle(() => formatRefundOutcome(openedResult)), "열람 거절의 formatRefundOutcome");
    const expiredLines = okValue(await settle(() => formatRefundOutcome(expiredResult)), "기간 거절의 formatRefundOutcome");

    expectRanAtFirstLine(openedResult, openedLines, openedClock, "열람 거절");
    expectRanAtFirstLine(expiredResult, expiredLines, expiredClock, "기간 거절");
    const openedText = openedLines.join("\n");
    expect(openedText).toContain("거절: 열람함");
    expect(openedText).toContain("열람 시각: 2026-11-02T12:00:00+09:00");
    const expiredText = expiredLines.join("\n");
    expect(expiredText).toContain("거절: 기간 지남");
    expect(expiredText).toContain("결제 확인 시각: 2026-10-01T14:00:00+09:00");
    expect(expiredText).toContain("환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00");
    expect(expiredText).toContain("문의 접수 시각: 2026-10-09T00:00:00+09:00");
    expect(expiredLines.filter((line) => line.includes("168시간")), "168시간을 담은 줄은 없어야 한다").toEqual([]);
    expectJsonCarries(openedLines, ["opened", "열람함"]);
    expectJsonCarries(expiredLines, ["window_expired", "기간 지남"]);
    expect(formatKst(new Date("2026-11-02T01:00:00Z"))).toBe("2026-11-02T10:00:00+09:00");
  });
});
