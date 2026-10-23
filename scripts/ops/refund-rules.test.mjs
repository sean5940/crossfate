import { describe, expect, it } from "vitest";

import { judgeRefund, parseRefundArgs } from "./refund-rules.mjs";

const ENV = { PORTONE_API_SECRET: "dummy-secret" };
const ROW = { id: "r1", product_id: "luck-deep", target_id: "abc", amount: 1000, payment_id: "pay-1", refunded_at: null };
const PAID = { kind: "found", payment: { id: "pay-1", status: "PAID", amount: { total: 1000 } } };
const NOT_FOUND = { kind: "not_found" };
const INQUIRY_AT = ["--inquiry-at", "2026-10-10T14:03:00+09:00"];

describe("환불 인자 해석", () => {
  it("--execute 없이 --local 로 부르면 dry-run 인자가 나온다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "중복 결제", "--local", ...INQUIRY_AT], ENV);
    expect(result).toMatchObject({
      ok: true,
      args: { paymentId: "pay-1", target: "local", execute: false, orphan: false, inquiryAt: new Date("2026-10-10T05:03:00.000Z") },
    });
  });

  it("--local 과 --remote 가 둘 다 없으면 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "중복 결제"], ENV);
    expect(result.ok).toBe(false);
  });

  it("--local 과 --remote 를 함께 주면 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local", "--remote"], ENV);
    expect(result.ok).toBe(false);
  });

  it("--reason 이 공백뿐이면 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "   ", "--local"], ENV);
    expect(result.ok).toBe(false);
  });

  it("결제 아이디에 따옴표와 세미콜론이 있으면 거절한다", () => {
    const result = parseRefundArgs(["pay';drop table purchases;--", "--reason", "x", "--local"], ENV);
    expect(result.ok).toBe(false);
  });

  it("PORTONE_API_SECRET 이 없으면 변수 이름만 알리고 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local"], { PORTONE_API_SECRET: "", OTHER: "leak-me" });
    expect(result).toMatchObject({ ok: false });
    expect(result.message).toContain("PORTONE_API_SECRET");
    expect(result.message).not.toContain("leak-me");
  });

  it("알 수 없는 플래그는 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local", "--force"], ENV);
    expect(result.ok).toBe(false);
  });
});

describe("문의 접수 시각 인자", () => {
  it("연결 결제에 --inquiry-at 을 주지 않으면 그 인자가 필요하다고 알리고 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local"], ENV);
    expect(result).toMatchObject({ ok: false });
    expect(result.message).toContain("--inquiry-at 이 필요하다");
    expect(result.message).toContain("2026-10-10T14:03:00+09:00");
  });

  it.each([
    ["--inquiry-at 이 오프셋 없는 시각이면 받은 값을 되풀이하며 거절한다", "2026-10-10T14:03:00"],
    ["--inquiry-at 이 달력에 없는 날이면 받은 값을 되풀이하며 거절한다", "2026-02-30T10:00:00+09:00"],
  ])("%s", (_, raw) => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local", "--inquiry-at", raw], ENV);
    expect(result).toMatchObject({ ok: false });
    expect(result.message).toContain(raw);
  });

  it("--orphan 은 --inquiry-at 없이 통과하고 문의 시각이 비어 있다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local", "--orphan"], ENV);
    expect(result).toMatchObject({ ok: true, args: { orphan: true, inquiryAt: null } });
  });

  it("--orphan 에 --inquiry-at 을 함께 주면 쓰이지 않는 값이라 거절한다", () => {
    const result = parseRefundArgs(["pay-1", "--reason", "x", "--local", "--orphan", ...INQUIRY_AT], ENV);
    expect(result).toMatchObject({ ok: false });
    expect(result.message).toContain("--inquiry-at");
  });
});

describe("환불 판정", () => {
  it("D1 에도 포트원에도 없으면 nothing_found 로 거절한다", () => {
    expect(judgeRefund({ row: null, lookup: NOT_FOUND, orphan: false })).toMatchObject({ ok: false, code: "nothing_found" });
  });

  it("D1 에 환불 시각이 있으면 포트원이 이미 취소 상태여도 already_refunded 로 먼저 거절한다", () => {
    const row = { ...ROW, refunded_at: "2026-10-09T01:00:00.000Z" };
    const lookup = { kind: "found", payment: { status: "CANCELLED", amount: { total: 1000 } } };
    expect(judgeRefund({ row, lookup, orphan: false })).toMatchObject({ ok: false, code: "already_refunded" });
  });

  it("포트원 상태가 CANCELLED 면 already_cancelled 로 거절한다", () => {
    const lookup = { kind: "found", payment: { status: "CANCELLED", amount: { total: 1000 } } };
    expect(judgeRefund({ row: ROW, lookup, orphan: false })).toMatchObject({ ok: false, code: "already_cancelled" });
  });

  it("D1 에는 있고 포트원에는 없으면 d1_without_payment 로 거절한다", () => {
    expect(judgeRefund({ row: ROW, lookup: NOT_FOUND, orphan: false })).toMatchObject({ ok: false, code: "d1_without_payment" });
  });

  it("결제 완료 상태가 아니면 not_paid 로 거절한다", () => {
    const lookup = { kind: "found", payment: { status: "READY", amount: { total: 1000 } } };
    expect(judgeRefund({ row: ROW, lookup, orphan: false })).toMatchObject({ ok: false, code: "not_paid" });
  });

  it("금액을 읽을 수 없으면 bad_amount 로 거절한다", () => {
    const lookup = { kind: "found", payment: { status: "PAID" } };
    expect(judgeRefund({ row: ROW, lookup, orphan: false })).toMatchObject({ ok: false, code: "bad_amount" });
  });

  it("포트원에만 있는 PAID 결제는 --orphan 없이 orphan_needs_flag 로 거절한다", () => {
    expect(judgeRefund({ row: null, lookup: PAID, orphan: false })).toMatchObject({ ok: false, code: "orphan_needs_flag" });
  });

  it("D1 행이 있는 결제에 --orphan 을 주면 orphan_has_row 로 거절한다", () => {
    expect(judgeRefund({ row: ROW, lookup: PAID, orphan: true })).toMatchObject({ ok: false, code: "orphan_has_row" });
  });

  it("D1 행과 PAID 결제가 맞으면 linked 로 통과한다", () => {
    expect(judgeRefund({ row: ROW, lookup: PAID, orphan: false })).toEqual({ ok: true, mode: "linked" });
  });

  it("포트원에만 있는 PAID 결제에 --orphan 을 주면 orphan 으로 통과한다", () => {
    expect(judgeRefund({ row: null, lookup: PAID, orphan: true })).toEqual({ ok: true, mode: "orphan" });
  });
});
