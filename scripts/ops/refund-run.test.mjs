import { describe, expect, it, vi } from "vitest";

import { encodeCustomData } from "../../apps/web/lib/payment/verify";
import { runRefund } from "./refund-run.mjs";

const NOW = new Date("2026-10-09T05:00:00.000Z");
const AT = NOW.toISOString();
const ROW = { id: "r1", product_id: "luck-deep", target_id: "abc", amount: 1000, payment_id: "pay-1", refunded_at: null };
const PAID = {
  kind: "found",
  payment: { id: "pay-1", status: "PAID", currency: "KRW", channel: { type: "TEST" }, amount: { total: 1000 }, customData: null },
};
const ARGS = { paymentId: "pay-1", reason: "중복 결제", target: "local", wranglerEnv: null, execute: false, orphan: false };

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
  };
  return { portone, d1, calls, deps: { portone, d1, now: NOW } };
}

describe("환불 실행 흐름", () => {
  it("--execute 없이 돌리면 취소와 기록을 부르지 않고 결제 아이디·금액·대상·바뀔 행을 보여 준다", async () => {
    const { deps, portone, d1 } = setup();
    const { exitCode, lines } = await runRefund(ARGS, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
    const text = lines.join("\n");
    expect(text).toContain("pay-1");
    expect(text).toContain("1000");
    expect(text).toContain("luck-deep / abc");
    expect(text).toContain("refunded_at");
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

  it("D1 에도 포트원에도 없는 결제 아이디는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: null, lookup: { kind: "not_found" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
    expect(lines.join("\n")).toContain("nothing_found");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("이미 환불 시각이 있는 결제는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: { ...ROW, refunded_at: "2026-10-08T00:00:00.000Z" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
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
