import { describe, expect, it } from "vitest";

import { formatRefundAfterOpen, formatUnopenedRate } from "@/server/metrics/unopened-rate";
import type { RefundAfterOpenResult, UnopenedRateResult } from "@/server/metrics/unopened-rate";

// 배포 시각은 UTC 로 01:00 이고 측정 시각은 UTC 로 전날 15:00 이다.
// 한국 시간으로 바꾸지 않고 UTC 그대로 적으면 시각이 아홉 시간 어긋나고 측정 시각은 날짜도 하루 어긋난다.
const D = new Date("2026-11-01T10:00:00+09:00");
const M = new Date("2026-12-01T00:00:00+09:00");
const D_TEXT = "2026-11-01T10:00:00+09:00";
const M_TEXT = "2026-12-01T00:00:00+09:00";

const JUDGED: UnopenedRateResult = {
  deployedAt: D,
  measuredAt: M,
  denominator: 20,
  unopened: 3,
  ratePercent: 15,
  verdict: "judged",
};
const NOT_JUDGED: UnopenedRateResult = { ...JUDGED, denominator: 19, ratePercent: 15.79, verdict: "not_judged" };
const EMPTY: UnopenedRateResult = {
  ...JUDGED,
  denominator: 0,
  unopened: 0,
  ratePercent: null,
  verdict: "not_judged",
};

// 사람이 읽는 줄이다. 끝의 JSON 한 줄은 뺀다.
function readable(lines: string[]): string {
  return lines.slice(0, -1).join("\n");
}

// 끝의 한 줄이 줄바꿈 없이 JSON 으로 읽혀야 운영자가 도구로 이어 받을 수 있다.
function lastJson(lines: string[]): unknown {
  const last = lines[lines.length - 1] ?? "";
  expect(last).not.toContain("\n");
  return JSON.parse(last);
}

describe("미열람 비율 출력", () => {
  it("첫 줄에 배포 시각과 측정 시각을 한국 시간(+09:00)으로 적는다", () => {
    const first = formatUnopenedRate(JUDGED)[0];

    expect(first).toContain(D_TEXT);
    expect(first).toContain(M_TEXT);
  });

  // 판정 문구는 분모 20 문턱의 양쪽에서 갈린다.
  it("판정한 결과는 판정함 줄을 쓴다", () => {
    expect(readable(formatUnopenedRate(JUDGED))).toContain("판정함");
  });

  it("판정하지 않은 결과는 판정 안 함 줄을 쓰고 판정함은 쓰지 않는다", () => {
    const text = readable(formatUnopenedRate(NOT_JUDGED));

    expect(text).toContain("판정 안 함");
    expect(text).not.toContain("판정함");
  });

  it("분모가 0이면 비율 줄에 계산 불가를 쓴다", () => {
    expect(readable(formatUnopenedRate(EMPTY))).toContain("계산 불가");
  });

  it("끝의 한 줄은 JSON 이고 시각을 +09:00 꼴 문자열로 담는다", () => {
    expect(lastJson(formatUnopenedRate(JUDGED))).toEqual({
      deployedAt: D_TEXT,
      measuredAt: M_TEXT,
      denominator: 20,
      unopened: 3,
      ratePercent: 15,
      verdict: "judged",
    });
  });

  // 비율이 없는 값을 0 이나 빈 문자열로 써 버리면 도구가 0% 로 읽는다.
  it("분모가 0이면 JSON 의 비율이 null 이다", () => {
    expect(lastJson(formatUnopenedRate(EMPTY))).toMatchObject({ ratePercent: null });
  });
});

describe("열람 뒤 환불 대조 출력", () => {
  const RESULT: RefundAfterOpenResult = { deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 };

  it("첫 줄에 배포 시각을 한국 시간(+09:00)으로 적는다", () => {
    expect(formatRefundAfterOpen(RESULT)[0]).toContain(D_TEXT);
  });

  // 두 건수를 다르게 두어(1과 2) 이름이 서로 바뀌면 값이 어긋나 드러나게 한다.
  it("끝의 한 줄은 JSON 이고 시각을 +09:00 꼴 문자열로 두 건수를 이름대로 담는다", () => {
    expect(lastJson(formatRefundAfterOpen(RESULT))).toEqual({
      deployedAt: D_TEXT,
      refundedAfterOpen: 1,
      claimedWithoutRefund: 2,
    });
  });
});
