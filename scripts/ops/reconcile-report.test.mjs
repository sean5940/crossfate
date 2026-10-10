import { describe, expect, it } from "vitest";

import { findUnrecordedPayments } from "./reconcile-core.mjs";
import { formatReport, orphanCommand } from "./reconcile-report.mjs";
import { parseRefundArgs } from "./refund-rules.mjs";

const RANGE = { from: "2026-10-01T00:00:00.000Z", until: "2026-10-09T04:50:00.000Z" };
const REMOTE = { target: "remote", wranglerEnv: null };

// 결제마다 대상이 달라야 한 결제의 보고에 다른 결제 아이디가 새는지 알 수 있다.
function portonePayment(id, overrides = {}) {
  return {
    id,
    status: "PAID",
    amount: { total: 1000 },
    currency: "KRW",
    channel: { type: "LIVE" },
    paidAt: "2026-10-08T01:02:03.000Z",
    customData: JSON.stringify({ p: "luck-deep", t: `target-${id}` }),
    ...overrides,
  };
}

function d1Row(paymentId, targetId = `target-${paymentId}`) {
  return { payment_id: paymentId, product_id: "luck-deep", target_id: targetId };
}

function reportLines(portonePayments, d1Rows, d1Target = REMOTE) {
  const { checked, missing } = findUnrecordedPayments(portonePayments, d1Rows);
  return formatReport({ range: RANGE, checked, missing, d1Target });
}

function reportText(portonePayments, d1Rows) {
  return reportLines(portonePayments, d1Rows).join("\n");
}

describe("대조 보고", () => {
  // V4 본 시나리오의 출력. D1 에 있는 결제 아이디가 보고에 새면 운영자가 멀쩡한 결제를 취소할 수 있다.
  it("D1 에 없는 결제만 보고에 나오고 그 결제 아이디를 넣은 --orphan 취소 명령 예시가 붙는다", () => {
    const text = reportText(
      [portonePayment("pay-1"), portonePayment("pay-2"), portonePayment("pay-3")],
      [d1Row("pay-1"), d1Row("pay-2")],
    );

    expect(text).toContain("pay-3");
    expect(text).not.toContain("pay-1");
    expect(text).not.toContain("pay-2");
    expect(text).toMatch(/refund\.mjs pay-3 .*--orphan/);
  });

  // 같은 대상에 이미 결제가 기록돼 있으면 사용자가 한 번 더 결제한 이중 결제다. 취소할 후보로 보인다.
  it("같은 대상에 D1 이 기록한 다른 결제가 있으면 그 결제 아이디와 이중 결제로 보인다는 표시가 나온다", () => {
    const sameTarget = JSON.stringify({ p: "luck-deep", t: "abc" });
    const text = reportText([portonePayment("pay-5", { customData: sameTarget })], [d1Row("pay-1", "abc")]);

    expect(text).toContain("pay-1");
    expect(text).toContain("이중 결제로 보인다");
    expect(text).not.toContain("기록된 결제 없음");
  });

  // 같은 대상에 기록이 없으면 결제만 되고 리포트가 안 열린 사용자일 수 있다. 바로 취소하면 안 되는 건이다.
  it("같은 대상에 기록된 결제가 없으면 취소 전에 문의 내역을 보라고 안내한다", () => {
    const text = reportText([portonePayment("pay-3")], [d1Row("pay-1")]);

    expect(text).toContain("기록된 결제 없음");
    expect(text).toContain("문의 내역");
    expect(text).not.toContain("이중 결제로 보인다");
  });

  // 대상을 읽지 못하면 같은 대상의 기록을 찾을 수 없다. 기록이 없다고 단정하는 문구가 나가면 안 된다.
  it.each([
    ["대상 정보가 없으면", undefined],
    ["대상 정보가 JSON 이 아니면", "{not json"],
  ])("%s 대상 칸에 읽을 수 없음이 나온다", (_, customData) => {
    const text = reportText([portonePayment("pay-3", { customData })], [d1Row("pay-1")]);

    expect(text).toContain("읽을 수 없음");
    expect(text).not.toContain("기록된 결제 없음");
  });

  // 포트원 응답의 값이 셸 명령에 그대로 들어가 복사 실행되는 일을 막는다. 표에는 남겨 운영자가 건을 볼 수 있게 한다.
  it("형식이 맞지 않는 결제 아이디는 표에는 나오고 취소 명령 예시는 만들지 않는다", () => {
    const badId = "pay-9';drop table purchases;--";
    const text = reportText([portonePayment(badId)], []);

    expect(text).toContain(badId);
    expect(text).toContain("형식이 맞지 않아 명령 예시를 만들지 않는다");
    expect(text).not.toContain("refund.mjs");
  });

  // 명령 예시가 실제 refund.mjs 의 옵션 이름과 어긋나면 운영자가 복사해도 거절당하거나 엉뚱한 D1 을 본다.
  it.each([
    ["--local --env dev", { target: "local", wranglerEnv: "dev" }],
    ["--remote", { target: "remote", wranglerEnv: null }],
  ])("%s 대상으로 만든 취소 명령 예시를 환불 스크립트의 인자 해석에 넣으면 그 D1 대상의 --orphan dry-run 요청이 된다", (_, d1Target) => {
    const command = orphanCommand("pay-3", d1Target);
    const argv = command
      .match(/"[^"]*"|\S+/g)
      .slice(2)
      .map((token) => token.replace(/^"|"$/g, ""));

    const parsed = parseRefundArgs(argv, { PORTONE_API_SECRET: "dummy-secret" });

    expect(parsed).toMatchObject({
      ok: true,
      args: { paymentId: "pay-3", target: d1Target.target, wranglerEnv: d1Target.wranglerEnv, orphan: true, execute: false },
    });
  });

  // 불일치가 없을 때 명령 예시가 붙으면 운영자가 취소할 건이 있다고 오해한다.
  it("D1 에 없는 결제가 없으면 기간과 건수 한 줄에 없다는 한 줄만 붙는다", () => {
    const lines = reportLines([portonePayment("pay-1"), portonePayment("pay-2")], [d1Row("pay-1"), d1Row("pay-2")]);

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain(RANGE.from);
    expect(lines[0]).toContain("2건");
    expect(lines[1]).toBe("D1 에 없는 결제가 없다.");
  });
});
