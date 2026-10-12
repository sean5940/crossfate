/**
 * 환불 선점·마무리·선점 해제 시험 사례다.
 * 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다.
 * 세 구현이 같은 구매에 같은 답을 내는지 보려는 것이라 기대값은 구현마다 같다.
 * 단언은 `PurchaseStore` 공개 메서드로만 한다. 구현 안쪽 상태는 보지 않는다.
 */

import { describe, expect, it } from "vitest";

import { CLAIMED_AT, FIRST_OPEN_AT, PURCHASE_ID, REFUNDED_AT, purchaseRecord, type SeedStore } from "./store-fixtures";

/** 첫 선점 다음에 다시 선점하는 시각이다. 처음 시각과 달라야 덮어썼는지 알 수 있다. */
const SECOND_CLAIM_AT = new Date("2026-11-02T04:01:00.000Z");
/** 문의가 접수된 시각이다. 환불 시각과 다르게 잡아 두 인자를 맞바꿔 쓰는 실수를 드러낸다. */
const INQUIRY_AT = new Date("2026-11-02T03:30:00.000Z");

export function registerRefundCases(label: string, seed: SeedStore): void {
  describe(`${label}의 claimRefund`, () => {
    it("환불을 선점하면 claimed 를 돌려주고 선점 시각을 처리 중 표시로 남긴다", async () => {
      const store = await seed([purchaseRecord()]);

      const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("claimed");
      expect(stored?.refundClaimedAt).toEqual(CLAIMED_AT);
    });

    it("환불을 선점한 구매를 열면 refund_in_progress 로 거절하고 열람 시각을 남기지 않는다", async () => {
      const store = await seed([purchaseRecord()]);
      await store.claimRefund(PURCHASE_ID, CLAIMED_AT);

      const result = await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toEqual({ result: "not_openable", reason: "refund_in_progress" });
      expect(stored?.openedAt).toBeNull();
    });

    it("환불을 선점한 구매를 다시 선점하면 claim_in_progress 를 돌려주고 처음 선점 시각을 그대로 둔다", async () => {
      const store = await seed([purchaseRecord()]);
      await store.claimRefund(PURCHASE_ID, CLAIMED_AT);

      const result = await store.claimRefund(PURCHASE_ID, SECOND_CLAIM_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("claim_in_progress");
      expect(stored?.refundClaimedAt).toEqual(CLAIMED_AT);
    });

    it("이미 연 구매의 환불을 선점하면 opened 를 돌려주고 처리 중 표시를 남기지 않는다", async () => {
      const store = await seed([purchaseRecord()]);
      await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);

      const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("opened");
      expect(stored?.refundClaimedAt).toBeNull();
    });

    // 처리 중 표시가 남아 있어도 환불이 끝난 쪽이 먼저다. 순서가 바뀌면 끝난 환불을 처리 중으로 답한다.
    it("환불이 끝난 구매의 환불을 선점하면 처리 중 표시가 남아 있어도 already_refunded 를 돌려준다", async () => {
      const refunded = purchaseRecord({ refundedAt: REFUNDED_AT, refundClaimedAt: CLAIMED_AT });
      const store = await seed([refunded]);

      const result = await store.claimRefund(PURCHASE_ID, SECOND_CLAIM_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("already_refunded");
      expect(stored).toEqual(refunded);
    });

    it("결제가 확인되지 않은 구매의 환불을 선점하면 already_refunded 를 돌려주고 구매 기록을 바꾸지 않는다", async () => {
      const unconfirmed = purchaseRecord({ paymentConfirmedAt: null });
      const store = await seed([unconfirmed]);

      const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("already_refunded");
      expect(stored).toEqual(unconfirmed);
    });

    // 배포 전에 환불된 구매는 환불 시각만 있고 처리 중 표시가 없다.
    it("환불 시각만 있고 처리 중 표시가 없는 구매의 환불을 선점하면 already_refunded 를 돌려주고 구매 기록을 바꾸지 않는다", async () => {
      const refunded = purchaseRecord({ refundedAt: REFUNDED_AT });
      const store = await seed([refunded]);

      const result = await store.claimRefund(PURCHASE_ID, CLAIMED_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toBe("already_refunded");
      expect(stored).toEqual(refunded);
    });
  });

  describe(`${label}의 completeRefund·releaseRefundClaim`, () => {
    it("환불을 마무리하면 환불 시각과 문의 접수 시각을 쓰고 처리 중 표시는 남기며 열람 시각은 비워 둔다", async () => {
      const store = await seed([purchaseRecord({ refundClaimedAt: CLAIMED_AT })]);

      await store.completeRefund(PURCHASE_ID, REFUNDED_AT, INQUIRY_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(stored).toEqual(
        purchaseRecord({ refundClaimedAt: CLAIMED_AT, refundedAt: REFUNDED_AT, refundInquiryAt: INQUIRY_AT }),
      );
    });

    // 한 행도 못 바꾸는 마무리가 조용히 끝나면 환불 기록이 빠진 줄 아무도 모른다.
    it("처리 중 표시가 없는 구매의 환불을 마무리하려 하면 던지고 구매 기록을 바꾸지 않는다", async () => {
      const store = await seed([purchaseRecord()]);

      await expect(store.completeRefund(PURCHASE_ID, REFUNDED_AT, INQUIRY_AT)).rejects.toThrow();
      const stored = await store.findById(PURCHASE_ID);

      expect(stored).toEqual(purchaseRecord());
    });

    it("환불 처리 중 표시를 풀면 그 표시만 비고 다른 칸은 그대로다", async () => {
      const store = await seed([purchaseRecord({ refundClaimedAt: CLAIMED_AT })]);

      await store.releaseRefundClaim(PURCHASE_ID);
      const stored = await store.findById(PURCHASE_ID);

      expect(stored).toEqual(purchaseRecord());
    });

    it("환불 처리 중 표시를 푼 구매는 다시 열린다", async () => {
      const store = await seed([purchaseRecord({ refundClaimedAt: CLAIMED_AT })]);
      await store.releaseRefundClaim(PURCHASE_ID);

      const result = await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);

      expect(result).toEqual({ result: "opened", openedAt: FIRST_OPEN_AT });
    });
  });
}
