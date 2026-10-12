import { describe, expect, it, vi } from "vitest";

import { encodeCustomData } from "../../apps/web/lib/payment/verify";
import { runRefund } from "./refund-run.mjs";

const NOW = new Date("2026-10-09T05:00:00.000Z");
const AT = NOW.toISOString();
const ROW = {
  id: "r1", product_id: "luck-deep", target_id: "abc", amount: 1000, payment_id: "pay-1", refunded_at: null,
  settled: 1, paid_at: "2026-10-07T00:00:00.000Z", opened_at: null, refund_claimed_at: null, refund_inquiry_at: null,
};
const PAID = {
  kind: "found",
  payment: { id: "pay-1", status: "PAID", currency: "KRW", channel: { type: "TEST" }, amount: { total: 1000 }, customData: null },
};
const INQUIRY_AT = new Date("2026-10-09T04:00:00.000Z");
const ARGS = { paymentId: "pay-1", reason: "중복 결제", target: "local", wranglerEnv: null, execute: false, orphan: false, inquiryAt: INQUIRY_AT };

function expectNoWrites({ portone, d1 }) {
  expect(portone.cancelPayment).not.toHaveBeenCalled();
  for (const name of ["markRefunded", "claimRefund", "completeRefund", "releaseRefundClaim"]) expect(d1[name]).not.toHaveBeenCalled();
}

function setup({ row = ROW, lookup = PAID, cancel = { kind: "ok", status: "SUCCEEDED" }, markRefunded } = {}) {
  const calls = [];
  const portone = {
    getPayment: vi.fn(async () => lookup),
    cancelPayment: vi.fn(async () => {
      calls.push("cancel");
      return cancel;
    }),
  };
  const d1 = {
    findByPaymentId: vi.fn(async () => row),
    markRefunded: vi.fn(
      markRefunded ??
        (async (id, at) => {
          calls.push("mark");
          return { ...ROW, refunded_at: at };
        }),
    ),
    markRefundedSql: vi.fn((id, at) => `update purchases set refunded_at = '${at}' where payment_id = '${id}';`),
    claimRefund: vi.fn(async () => "claimed"),
    completeRefund: vi.fn(async () => null),
    releaseRefundClaim: vi.fn(async () => {}),
  };
  return { portone, d1, calls, deps: { portone, d1, now: NOW } };
}

describe("환불 실행 흐름", () => {
  it("--execute 없이 돌리면 선점·취소·기록을 부르지 않고 결제 아이디·금액·대상·바뀔 칸·문의 접수 시각을 보여 준다", async () => {
    const { deps, portone, d1 } = setup();
    const { exitCode, lines } = await runRefund(ARGS, deps);
    expect(exitCode).toBe(0);
    expectNoWrites({ portone, d1 });
    const text = lines.join("\n");
    expect(text).toContain("pay-1");
    expect(text).toContain("1000");
    expect(text).toContain("luck-deep / abc");
    expect(text).toContain("문의 접수 시각: 2026-10-09T13:00:00+09:00");
    for (const column of ["refund_claimed_at", "refunded_at", "refund_inquiry_at"]) expect(text).toContain(column);
  });

  it("--execute 로 돌리면 그 결제 아이디를 취소한 뒤에 D1 에 기록한다", async () => {
    const { deps, portone, d1, calls } = setup();
    const { exitCode } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).toHaveBeenCalledTimes(1);
    expect(portone.cancelPayment).toHaveBeenCalledWith("pay-1", { reason: "중복 결제", currentCancellableAmount: 1000 });
    expect(d1.markRefunded).toHaveBeenCalledWith("pay-1", AT);
    expect(calls).toEqual(["cancel", "mark"]);
  });

  // 아래 두 시험은 종료 코드를 2 에서 1 로 바꿨다. 없는 결제와 이미 환불은 거절이 아니라 입력 오류다 (ADR-0002 2절 판정 1·종료 코드, TASK-0a 대응표).
  it("D1 에도 포트원에도 없는 결제 아이디는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: null, lookup: { kind: "not_found" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(1);
    expect(lines.join("\n")).toContain("nothing_found");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("이미 환불 시각이 있는 결제는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: { ...ROW, refunded_at: "2026-10-08T00:00:00.000Z" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(1);
    expect(lines.join("\n")).toContain("already_refunded");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("포트원에서 이미 취소된 결제는 D1 을 바꾸지 않고 직접 실행할 SQL 을 보여 준다", async () => {
    const lookup = { kind: "found", payment: { ...PAID.payment, status: "CANCELLED" } };
    const { deps, portone, d1 } = setup({ lookup });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
    expect(lines.join("\n")).toContain("already_cancelled");
    expect(lines.join("\n")).toContain("update purchases set refunded_at");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("D1 에 없는 PAID 결제는 --orphan 없이 --execute 를 줘도 취소하지 않는다", async () => {
    const { deps, portone } = setup({ row: null });
    const { exitCode } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
    expect(portone.cancelPayment).not.toHaveBeenCalled();
  });

  // 거절은 종료 코드 2, 입력 오류는 1 이고 둘 다 쓰기가 없다 (ADR-0002 2절). 양성 대조는 위 --execute 시험과 마지막 행(문의가 지금과 같은 시각)이다.
  // 행 칸을 undefined 로 주면 그 키를 지운다. 0005 가 더한 칸이 아직 없는 행을 만든다.
  const BEFORE_0005 = { opened_at: undefined, refund_claimed_at: undefined, refund_inquiry_at: undefined };
  it.each([
    ["열람 시각이 있는 구매는 --execute 여도 열람함으로 거절한다", { opened_at: "2026-10-08T09:00:00.000Z" }, {}, 2, "거절: 열람함"],
    ["열람 시각이 있는 구매는 dry-run 에서도 열람함으로 거절한다", { opened_at: "2026-10-08T09:00:00.000Z" }, { execute: false }, 2, "거절: 열람함"],
    [
      "문의가 결제 확인 168시간을 1초 넘기면 기간 지남으로 거절한다",
      { paid_at: "2026-10-01T00:00:00.000Z" },
      { inquiryAt: new Date("2026-10-08T00:00:01.000Z") },
      2,
      "거절: 기간 지남",
    ],
    ["결제 확인 전 구매는 입력 오류로 끝난다", { settled: 0 }, {}, 1, "not_confirmed"],
    ["문의가 결제 확인보다 이르면 입력 오류로 끝난다", {}, { inquiryAt: new Date("2026-10-06T23:59:59.000Z") }, 1, "inquiry_before_confirmation"],
    ["문의가 지금보다 1밀리초 늦으면 입력 오류로 끝난다", {}, { inquiryAt: new Date("2026-10-09T05:00:00.001Z") }, 1, "inquiry_in_future"],
    ["처리 중 표시가 이미 있으면 입력 오류로 끝난다", { refund_claimed_at: "2026-10-09T03:00:00.000Z" }, {}, 1, "claim_in_progress"],
    ["마이그레이션 0005 를 적용하지 않은 행은 입력 오류로 끝난다", BEFORE_0005, {}, 1, "마이그레이션 0005"],
    ["문의가 지금과 같은 시각이면 dry-run 계획을 낸다", {}, { execute: false, inquiryAt: NOW }, 0, "dry-run: 아무것도 바꾸지 않았다"],
  ])("%s", async (_title, rowPatch, argsPatch, expected, needle) => {
    const row = { ...ROW, ...rowPatch };
    for (const [column, value] of Object.entries(row)) if (value === undefined) delete row[column];
    const { deps, portone, d1 } = setup({ row });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true, ...argsPatch }, deps);
    expect(exitCode).toBe(expected);
    expect(lines.join("\n")).toContain(needle);
    expectNoWrites({ portone, d1 });
  });

  // 결제 준비가 실제로 싣는 customData 모양을 그대로 쓴다. 키를 손으로 적으면 스크립트와 같이 틀린다.
  it("--orphan dry-run 은 D1 행이 없어도 포트원 customData 로 상품과 대상을 보여 준다", async () => {
    const lookup = { kind: "found", payment: { ...PAID.payment, customData: encodeCustomData("luck-deep", "abc") } };
    const { deps, portone } = setup({ row: null, lookup });
    const { exitCode, lines } = await runRefund({ ...ARGS, orphan: true }, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(lines).toContain("대상: luck-deep / abc (포트원 customData 기준)");
  });

  it("--orphan --execute 면 포트원만 취소하고 D1 은 기록하지 않는다", async () => {
    const { deps, portone, d1 } = setup({ row: null });
    const { exitCode } = await runRefund({ ...ARGS, execute: true, orphan: true }, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).toHaveBeenCalledTimes(1);
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("포트원이 취소를 접수만 했으면 D1 에 기록하지 않고 부분 완료 코드로 끝난다", async () => {
    const { deps, d1 } = setup({ cancel: { kind: "ok", status: "REQUESTED" } });
    const { exitCode } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(4);
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("취소는 끝났는데 D1 기록이 던지면 부분 완료 코드와 직접 실행할 SQL 을 낸다", async () => {
    const { deps } = setup({
      markRefunded: async () => {
        throw new Error("wrangler 실패");
      },
    });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(4);
    expect(lines.join("\n")).toContain("update purchases set refunded_at");
  });

  it("포트원 취소 호출이 오류면 D1 에 기록하지 않고 외부 호출 실패 코드로 끝난다", async () => {
    const { deps, d1 } = setup({ cancel: { kind: "error", message: "HTTP 500" } });
    const { exitCode } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(3);
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });
});
