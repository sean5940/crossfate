// @vitest-environment node
/**
 * 환불 실행(`runRefund`)의 판정을 메모리 저장소와 호출을 세는 결제 취소 대역 위에서 확인한다.
 * 열람한 구매와 환불 기간이 지난 구매는 거절되고 취소 요청이 나가지 않으며 기록이 그대로여야 한다.
 * 환불 기간은 결제 확인 시각이 속한 KST 날짜로 세어 7일째 날 23:59:59 까지다. 결제 확인 시각에 168시간을 더해 재지 않는다.
 * 열지 않았고 기간 안이면 전액 취소가 한 번 요청되고 환불 시각이 남는다.
 * 취소 요청이 실패한 구매는 이어서 열 수 있어야 해서 `openReport` 도 한 번 부른다.
 */

import { describe, expect, it, vi } from "vitest";

import { openReport } from "@/server/open-step/open-report";
import { decideRefund, refundWindowEndsAt, refundWindowLastSecond } from "@/server/refund/decide-refund";
import { exitCodeOf, formatRefundOutcome } from "@/server/refund/run-refund";

import { peek, settle, snap } from "./support/assert-helpers";
import { codeOf, decisionOf, okValue, refundWorld } from "./support/refund-harness";
import { openedPurchase, preOpenPurchase } from "./support/purchase-rows";
import { allowAllAccess } from "./support/stubs";
import { C, HOUR_MS, plus } from "./support/times";

process.env.TZ = "UTC";
// openReport 가 리포트 원천을 읽는다. 원천 모듈과 server-only 를 대체한다.
// 접근 판정과 구매 저장소를 꺼내는 모듈도 대체해서 운영 DB 쪽 import 가 수집을 깨뜨리지 않게 한다.
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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

  it("TC-open-to-unlock-019 열지 않았고 환불 기간 안이면 전액 취소가 한 번 요청되고 환불 시각이 남는다", async () => {
    const purchase = preOpenPurchase({ amount: 9900, paymentConfirmedAt: new Date("2026-10-01T14:00:00+09:00") });
    const inquiryAt = new Date("2026-10-05T10:00:00+09:00");
    const now = new Date("2026-10-05T11:00:00+09:00");
    const world = refundWorld(purchase);

    const result = okValue(await world.run(inquiryAt, now), "runRefund");

    expect(result.outcome).toBe("refunded");
    expect(exitCodeOf(result)).toBe(0);
    const printed = formatRefundOutcome(result).join("\n");
    expect(printed).toContain("환불: 전액 9900원 취소 요청함");
    expect(printed).toContain("문의 접수 시각: 2026-10-05T10:00:00+09:00");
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

  it("TC-open-to-unlock-021 7일째 날 23:59:59 KST 문의는 결제 시각과 상관없이 환불 기간 안이다", async () => {
    const confirmedA = new Date("2026-10-01T14:00:00+09:00");
    const confirmedB = new Date("2026-10-01T23:59:59+09:00");
    const inquiryAt = new Date("2026-10-08T23:59:59+09:00");
    const now = new Date("2026-10-09T10:00:00+09:00");
    const a = preOpenPurchase({ subjectId: "luck-subject-a", paymentConfirmedAt: confirmedA });
    const b = preOpenPurchase({ subjectId: "luck-subject-b", paymentConfirmedAt: confirmedB });
    // A 와 결제 확인 시각이 같은 따로 된 구매다. 환불 기간 판정만 부른다.
    const sameDayAsA = preOpenPurchase({ subjectId: "luck-subject-c", paymentConfirmedAt: confirmedA });
    const world = refundWorld([a, b]);
    // A 의 문의는 결제 확인 뒤 168시간을 넘겼다. 시간으로 재면 기간 밖이고 KST 날짜로 세어야만 기간 안이다.
    expect(inquiryAt.getTime() - confirmedA.getTime(), "A 의 문의는 결제 확인 뒤 168시간보다 늦다").toBeGreaterThan(168 * HOUR_MS);

    const resultA = okValue(await world.run(inquiryAt, now, a.id), "구매 A 의 runRefund");
    const resultB = okValue(await world.run(inquiryAt, now, b.id), "구매 B 의 runRefund");

    expect(resultA.outcome, "구매 A").toBe("refunded");
    expect(resultB.outcome, "구매 B").toBe("refunded");
    expect(world.calls, "구매마다 전액 취소를 한 번씩 요청한다").toMatchObject([
      { amount: a.amount, paymentKey: a.paymentKey },
      { amount: b.amount, paymentKey: b.paymentKey },
    ]);
    for (const [name, confirmedAt] of [["A", confirmedA], ["B", confirmedB]] as const) {
      expect(refundWindowEndsAt(confirmedAt).toISOString(), `구매 ${name} 의 환불 기간 끝`).toBe("2026-10-08T15:00:00.000Z");
      expect(refundWindowLastSecond(confirmedAt).toISOString(), `구매 ${name} 의 환불 기간 마지막 시각`).toBe("2026-10-08T14:59:59.000Z");
    }
    // 초 아래도 기간 안이다.
    const subSecond = okValue(await settle(() => decideRefund(sameDayAsA, new Date("2026-10-08T23:59:59.500+09:00"))), "decideRefund");
    expect(subSecond).toMatchObject({ kind: "refund" });
  });

  it("TC-open-to-unlock-022 8일째 날 00:00:00 KST 문의는 거절되고 기록이 바뀌지 않는다", async () => {
    const confirmedAt = new Date("2026-10-01T14:00:00+09:00");
    const inquiryAt = new Date("2026-10-09T00:00:00+09:00");
    const purchase = preOpenPurchase({ paymentConfirmedAt: confirmedAt });
    // 같은 결제 확인 시각의 따로 된 구매다. 기간 끝 1밀리초 앞 문의로 판정만 부른다.
    const justBeforeEnd = preOpenPurchase({ subjectId: "luck-subject-b", paymentConfirmedAt: confirmedAt });
    const world = refundWorld(purchase);
    const before = peek(world.store, purchase.id);

    const result = okValue(await world.run(inquiryAt, new Date("2026-10-09T10:00:00+09:00")), "runRefund");

    expect(result.outcome).toBe("rejected");
    expect(decisionOf(result)).toMatchObject({
      kind: "reject",
      reason: "window_expired",
      paymentConfirmedAt: confirmedAt,
      windowEndsAt: new Date("2026-10-08T15:00:00.000Z"),
      windowLastSecond: new Date("2026-10-08T14:59:59.000Z"),
      inquiryAt,
    });
    expect(exitCodeOf(result)).toBe(2);
    expect(world.calls).toHaveLength(0);
    expect(snap(world.store, purchase.id)).toEqual(before);
    const oneMsBefore = okValue(await settle(() => decideRefund(justBeforeEnd, new Date("2026-10-08T23:59:59.999+09:00"))), "decideRefund");
    expect(oneMsBefore, "경계 1밀리초 앞 문의는 기간 안이다").toMatchObject({ kind: "refund" });
  });
});
