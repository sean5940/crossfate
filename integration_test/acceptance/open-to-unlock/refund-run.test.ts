// @vitest-environment node
/**
 * 환불 실행(`runRefund`)의 판정을 메모리 저장소와 호출을 세는 결제 취소 대역 위에서 확인한다.
 * 열람한 구매와 168시간을 넘긴 구매는 거절되고 취소 요청이 나가지 않으며 기록이 그대로여야 한다.
 * 열지 않았고 기간 안이면 전액 취소가 한 번 요청되고 환불 시각이 남는다.
 * 취소 요청이 실패한 구매는 이어서 열 수 있어야 해서 `openReport` 도 한 번 부른다.
 */

import { describe, expect, it, vi } from "vitest";

import { openReport } from "@/server/open-step/open-report";
import { decideRefund, REFUND_WINDOW_MS } from "@/server/refund/decide-refund";
import { exitCodeOf, formatRefundOutcome } from "@/server/refund/run-refund";

import { peek, settle, snap } from "./support/assert-helpers";
import { codeOf, decisionOf, okValue, refundWorld } from "./support/refund-harness";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { allowAllAccess } from "./support/stubs";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";
// openReport 가 리포트 원천을 읽는다. 원천 모듈과 server-only 를 대체한다.
// 접근 판정과 구매 저장소를 꺼내는 모듈도 대체해서 운영 DB 쪽 import 가 수집을 깨뜨리지 않게 한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);

describe("환불 실행", () => {
  it("TC-open-to-unlock-018 열람 시각이 있는 구매의 환불은 거절되고 취소 요청이 나가지 않으며 기록이 그대로다", async () => {
    const purchase = openedPurchase(plus(C, { hours: 2 }));
    const inquiryAt = plus(C, { hours: 3 });
    const world = refundWorld(purchase);
    const before = peek(world.store, purchase.id);

    const result = okValue(await world.run(inquiryAt, plus(C, { hours: 4 })), "runRefund");

    expect(result.outcome).toBe("rejected");
    expect(decisionOf(result)).toMatchObject({ kind: "reject", reason: "opened" });
    expect(exitCodeOf(result)).toBe(2);
    expect(world.calls).toHaveLength(0);
    // 판정만 부르는 함수도 같은 거절을 낸다. 쓰기가 없으니 기록은 아래 단언에서 그대로여야 한다.
    const decided = okValue(await settle(() => decideRefund(purchase, inquiryAt)), "decideRefund");
    expect(decided).toMatchObject({ kind: "reject", reason: "opened" });
    expect(snap(world.store, purchase.id)).toEqual(before);
  });

  it("TC-open-to-unlock-019 열지 않았고 167시간 59분이면 전액 취소가 한 번 요청되고 환불 시각이 남는다", async () => {
    const purchase = preOpenPurchase({ amount: 9900 });
    const inquiryAt = plus(C, { hours: 167, minutes: 59 });
    const now = plus(C, { hours: 170 });
    const world = refundWorld(purchase);

    const result = okValue(await world.run(inquiryAt, now), "runRefund");

    expect(result.outcome).toBe("refunded");
    expect(exitCodeOf(result)).toBe(0);
    expect(formatRefundOutcome(result).join("\n")).toContain("환불: 전액 9900원 취소 요청함");
    expect(world.calls).toHaveLength(1);
    expect(world.calls[0]).toMatchObject({ amount: 9900, paymentKey: purchase.paymentKey });
    const record = snap(world.store, purchase.id);
    expect(record.refundedAt).toEqual(now);
    expect(record.refundInquiryAt).toEqual(inquiryAt);
  });

  it("TC-open-to-unlock-020 취소 요청이 실패하면 처리 중 표시를 풀고 환불 시각을 남기지 않는다", async () => {
    const purchase = preOpenPurchase({ amount: 9900 });
    const world = refundWorld(purchase, { cancelResult: { ok: false, message: "결제 대행사가 취소를 거절했다" } });

    const result = okValue(await world.run(plus(C, { hours: 167, minutes: 59 }), plus(C, { hours: 170 })), "runRefund");

    expect(result.outcome).toBe("error");
    expect(codeOf(result)).toBe("cancel_failed");
    expect(exitCodeOf(result)).toBe(1);
    const record = snap(world.store, purchase.id);
    expect(record.refundedAt).toBeNull();
    expect(record.refundClaimedAt).toBeNull();
    expect(record.refundInquiryAt).toBeNull();
    // 처리 중 표시가 남았다면 이 열어보기가 막힌다.
    const request = new Request("http://localhost/api/open-step/open", { method: "POST" });
    const reopened = okValue(
      await settle(() =>
        openReport({ product: purchase.product, subjectId: purchase.subjectId }, request, {
          store: world.store,
          clock: { now: () => plus(C, { hours: 171 }) },
          access: allowAllAccess,
        }),
      ),
      "openReport",
    );
    expect(reopened.status).toBe("opened");
  });

  it("TC-open-to-unlock-021 168시간 정각은 환불 기간 안이다", async () => {
    const purchase = preOpenPurchase();
    const world = refundWorld(purchase);

    const result = okValue(await world.run(plus(C, { hours: 168 }), plus(C, { hours: 169 })), "runRefund");

    expect(result.outcome).toBe("refunded");
    expect(world.calls).toHaveLength(1);
    expect(world.calls[0]).toMatchObject({ amount: purchase.amount });
    expect(REFUND_WINDOW_MS).toBe(604_800_000);
  });

  it("TC-open-to-unlock-022 168시간을 1초 넘으면 거절되고 기록이 바뀌지 않는다", async () => {
    const purchase = preOpenPurchase();
    const world = refundWorld(purchase);
    const before = peek(world.store, purchase.id);

    const result = okValue(await world.run(plus(C, { hours: 168, seconds: 1 }), plus(C, { hours: 169 })), "runRefund");

    expect(result.outcome).toBe("rejected");
    expect(decisionOf(result)).toMatchObject({ kind: "reject", reason: "window_expired", windowEndsAt: plus(C, { hours: 168 }) });
    expect(exitCodeOf(result)).toBe(2);
    expect(world.calls).toHaveLength(0);
    expect(snap(world.store, purchase.id)).toEqual(before);
  });
});
