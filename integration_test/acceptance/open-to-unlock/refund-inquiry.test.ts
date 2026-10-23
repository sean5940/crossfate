// @vitest-environment node
/**
 * 환불 문의 접수 시각을 기준으로 한 판정을 확인한다.
 * 기간은 문의를 받은 시각으로 재고 스크립트를 언제 돌렸는지는 보지 않는다.
 * 문의 시각이 꼴에 맞지 않거나 결제 확인 앞이거나 시계 뒤이면 아무것도 쓰지 않고 오류로 끝난다.
 * 문의 뒤에 열었거나 판정과 선점 사이에 열렸으면 열람함으로 거절하고 기록을 그대로 둔다.
 * 환불 전제 밖의 구매(결제 확인 전·환불됨·없음)는 취소 요청 없이 입력 오류가 된다.
 */

import { describe, expect, it } from "vitest";

import { decideRefund } from "@/server/refund/decide-refund";
import { exitCodeOf, formatRefundOutcome, parseInquiryAt } from "@/server/refund/run-refund";

import { peek, settle, snap } from "./support/assert-helpers";
import { codeOf, decisionOf, inputErrorCode, okValue, refundWorld } from "./support/refund-harness";
import { openedPurchase, preOpenPurchase, refundedPurchase, unconfirmedPurchase } from "./support/purchase-rows";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";

describe("환불 문의 시각과 경합", () => {
  it("TC-open-to-unlock-035 문의가 환불 기간 안이면 스크립트를 기간 뒤에 실행해도 환불된다", async () => {
    // 결제 확인이 10월 1일(KST)이라 환불 기간은 10월 8일 23:59:59 까지다. 시계는 기간이 끝난 10월 9일 0시 뒤인 10월 12일이다.
    const purchase = preOpenPurchase({ paymentConfirmedAt: new Date("2026-10-01T14:00:00+09:00") });
    const inquiryAt = new Date("2026-10-08T22:00:00+09:00");
    const now = new Date("2026-10-12T10:00:00+09:00");
    const world = refundWorld(purchase);

    const result = okValue(await world.run(inquiryAt, now), "runRefund");

    expect(result.outcome).toBe("refunded");
    expect(world.calls).toHaveLength(1);
    expect(world.calls[0]).toMatchObject({ amount: purchase.amount });
    // 판정 함수는 시계를 받지 않는다. 같은 구매와 같은 문의 시각이면 언제 불러도 환불이다.
    expect(okValue(await settle(() => decideRefund(purchase, inquiryAt)), "decideRefund")).toMatchObject({ kind: "refund" });
    const record = snap(world.store, purchase.id);
    expect(record.refundedAt).toEqual(new Date("2026-10-12T01:00:00.000Z"));
    expect(record.refundInquiryAt).toEqual(new Date("2026-10-08T13:00:00.000Z"));
  });

  it("TC-open-to-unlock-036 문의 접수 시각 입력이 꼴에 맞지 않으면 아무것도 쓰지 않고 오류로 끝난다", async () => {
    const purchase = preOpenPurchase();
    const now = plus(C, { hours: 10 });

    const withoutOffset = await settle(() => parseInquiryAt("2026-11-02T14:00:00"));
    expect(withoutOffset.ok, "오프셋이 없는 문의 시각은 던져야 한다").toBe(false);
    expect(inputErrorCode(withoutOffset)).toBe("inquiry_without_offset");
    const withOffset = await settle(() => parseInquiryAt("2026-11-02T14:00:00+09:00"));
    expect(okValue(withOffset, "parseInquiryAt")).toEqual(new Date("2026-11-02T05:00:00Z"));

    const world = refundWorld(purchase);
    const before = peek(world.store, purchase.id);
    const beforeConfirmation = okValue(await world.run(plus(C, { minutes: -1 }), now), "결제 확인 앞 문의의 runRefund");
    const afterNow = okValue(await world.run(plus(C, { hours: 11 }), now), "시계 뒤 문의의 runRefund");

    expect(beforeConfirmation.outcome).toBe("error");
    expect(codeOf(beforeConfirmation)).toBe("inquiry_before_confirmation");
    expect(exitCodeOf(beforeConfirmation)).toBe(1);
    expect(afterNow.outcome).toBe("error");
    expect(codeOf(afterNow)).toBe("inquiry_in_future");
    expect(exitCodeOf(afterNow)).toBe(1);
    expect(world.calls).toHaveLength(0);
    expect(snap(world.store, purchase.id)).toEqual(before);
  });

  it("TC-open-to-unlock-037 문의 뒤 처리 전에 연 결제는 열람함으로 거절된다", async () => {
    const purchase = openedPurchase(plus(C, { hours: 11 }));
    const world = refundWorld(purchase);
    const before = peek(world.store, purchase.id);

    const result = okValue(await world.run(plus(C, { hours: 10 }), plus(C, { hours: 12 })), "runRefund");

    expect(result.outcome).toBe("rejected");
    expect(decisionOf(result)).toMatchObject({ kind: "reject", reason: "opened", openedAt: plus(C, { hours: 11 }) });
    expect(formatRefundOutcome(result).join("\n")).toContain("거절: 열람함");
    expect(world.calls).toHaveLength(0);
    expect(snap(world.store, purchase.id)).toEqual(before);
  });

  it("TC-open-to-unlock-038 판정과 처리 중 표시 사이에 열람이 생기면 열람함으로 거절되고 기록이 그대로다", async () => {
    const openedAt = plus(C, { hours: 11 });
    const purchase = preOpenPurchase();
    // 환불 판정이 끝난 뒤 처리 중 표시를 남기기 직전에 열람 요청이 먼저 끝나게 한다.
    const racing = refundWorld(purchase, {
      beforeClaim: async (store, purchaseId) => {
        await store.markOpened(purchaseId, openedAt);
      },
    });

    const result = okValue(await racing.run(plus(C, { hours: 10 }), plus(C, { hours: 12 })), "runRefund");

    expect(result.outcome).toBe("rejected");
    expect(decisionOf(result)).toMatchObject({ kind: "reject", reason: "opened", openedAt });
    expect(racing.calls).toHaveLength(0);
    const raced = snap(racing.store, purchase.id);
    expect(raced.refundClaimedAt).toBeNull();
    expect(raced.openedAt).toEqual(openedAt);

    // 반대 순서다. 환불 처리 중 표시를 먼저 잡은 구매는 열 수 없다.
    const other = preOpenPurchase({ subjectId: "luck-subject-b" });
    const claimed = refundWorld(other);
    expect(await claimed.store.claimRefund(other.id, plus(C, { hours: 10 }))).toBe("claimed");
    const late = await claimed.store.markOpened(other.id, plus(C, { hours: 11 }));
    expect(late).toEqual({ result: "not_openable", reason: "refund_in_progress" });
    const held = snap(claimed.store, other.id);
    expect(held.openedAt).toBeNull();
    // 어느 쪽이든 한 구매에 열람 시각과 환불 처리 중 표시가 함께 서지 않는다.
    for (const record of [raced, held]) {
      expect(record.openedAt !== null && record.refundClaimedAt !== null, `${record.id} 의 열람 시각과 처리 중 표시`).toBe(false);
    }
  });

  it("TC-open-to-unlock-043 환불 전제 밖의 구매(결제 확인 전·환불됨·없음)는 취소 요청 없이 입력 오류로 끝난다", async () => {
    const unconfirmed = unconfirmedPurchase({ subjectId: "luck-subject-b" });
    const refunded = refundedPurchase(plus(C, { hours: 5 }), { subjectId: "luck-subject-c" });
    const inquiryAt = plus(C, { hours: 10 });
    const now = plus(C, { hours: 11 });
    const world = refundWorld([unconfirmed, refunded]);
    const missingId = "purchase-no-such-id";
    const cases = [
      { what: "결제 확인 전", id: unconfirmed.id, code: "not_confirmed", purchase: unconfirmed },
      { what: "환불됨", id: refunded.id, code: "already_refunded", purchase: refunded },
      { what: "없는 구매", id: missingId, code: "not_found", purchase: null },
    ] as const;

    for (const { what, id, code, purchase } of cases) {
      const before = peek(world.store, id);

      const result = okValue(await world.run(inquiryAt, now, id), `${what}의 runRefund`);

      expect(result.outcome, what).toBe("error");
      expect(codeOf(result), what).toBe(code);
      expect(exitCodeOf(result), what).toBe(1);
      if (purchase !== null) {
        const decided = await settle(() => decideRefund(purchase, inquiryAt));
        expect(decided.ok, `${what}의 decideRefund 는 던져야 한다`).toBe(false);
        expect(inputErrorCode(decided), what).toBe(code);
      }
      expect(world.calls, what).toHaveLength(0);
      expect(peek(world.store, id), what).toEqual(before);
    }
  });
});
