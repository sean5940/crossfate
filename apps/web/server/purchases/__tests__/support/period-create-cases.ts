/**
 * 기간 상품 행(week-deep·year-deep·group-deep)을 만드는 저장소 계약 시험 사례다 (TASK-3 V2).
 * 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다. 세 구현이 같은 입력에 같은 답을 내는지 보려는 것이다.
 *
 * 열람 시각이 있는 환불 행은 공개 메서드로 만들 수 없어서(`claimRefund` 가 `opened` 를 돌려준다)
 * 시드 함수를 넘긴 구현에서만 그 사례를 돈다 (구현 문서 A10).
 */

import { describe, expect, it } from "vitest";

import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import {
  OLDER_WEEK,
  PAID_AT,
  PURCHASE_ID_PATTERN,
  STARTED_AT,
  WEEK,
  create,
  rowsOf,
  settle,
  settleAndRefund,
  type PeriodCaseOptions,
} from "./period-case-helpers";
import { FIRST_OPEN_AT, REFUNDED_AT, purchaseRecord } from "./store-fixtures";

export function registerPeriodCreateCases(label: string, empty: () => Promise<PurchaseStore>, options: PeriodCaseOptions = {}): void {
  describe(`${label}의 기간 행 만들기`, () => {
    it("같은 기간 행이 없으면 created 로 결제 확인 전 행을 만들고 결제 주문 id 로 쓸 수 있는 id 를 준다", async () => {
      const store = await empty();

      const result = await create(store);

      expect(result.status).toBe("created");
      expect(result.purchase.id).toMatch(PURCHASE_ID_PATTERN);
      expect(result.purchase).toMatchObject({
        product: "week-deep",
        subjectId: "match-1",
        periodKey: WEEK,
        amount: 1000,
        paymentKey: "",
        paymentConfirmedAt: null,
        openedAt: null,
        refundedAt: null,
      });
      expect(await rowsOf(store)).toHaveLength(1);
    });

    it("결제 확인 전 행만 있으면 reused 로 같은 id 를 돌려주고 행 수와 그 행의 칸을 바꾸지 않는다", async () => {
      const store = await empty();
      const first = await create(store, { amount: 1000, startedAt: STARTED_AT });

      const second = await create(store, { amount: 2000, startedAt: PAID_AT });

      expect(second.status).toBe("reused");
      expect(second.purchase).toEqual(first.purchase);
      expect(await rowsOf(store)).toEqual([first.purchase]);
    });

    it("결제 확인 행이 있으면 already_bought 로 그 행을 돌려주고 행을 더 만들지 않는다", async () => {
      const store = await empty();
      const first = await create(store);
      await settle(store, first.purchase.id);

      const second = await create(store);

      expect(second.status).toBe("already_bought");
      expect(second.purchase.id).toBe(first.purchase.id);
      expect(second.purchase.paymentConfirmedAt).toEqual(PAID_AT);
      expect(await rowsOf(store)).toHaveLength(1);
    });

    it("환불이 끝난 행만 있으면 created 로 새 id 의 행을 만든다", async () => {
      const store = await empty();
      const first = await create(store);
      await settleAndRefund(store, first.purchase.id);

      const second = await create(store);

      expect(second.status).toBe("created");
      expect(second.purchase.id).not.toBe(first.purchase.id);
      expect(await rowsOf(store)).toHaveLength(2);
    });

    it("환불 처리 중 표시만 있는 행은 아직 산 행이라 already_bought 다", async () => {
      const store = await empty();
      const first = await create(store);
      await settle(store, first.purchase.id);
      await store.claimRefund(first.purchase.id, REFUNDED_AT);

      const second = await create(store);

      expect(second.status).toBe("already_bought");
      expect(second.purchase.id).toBe(first.purchase.id);
    });

    it("기간 키만 다르면 created 로 별개의 행을 만든다", async () => {
      const store = await empty();
      const first = await create(store);

      const second = await create(store, { periodKey: OLDER_WEEK });

      expect(second.status).toBe("created");
      expect(second.purchase.id).not.toBe(first.purchase.id);
      expect(await rowsOf(store)).toHaveLength(2);
    });

    it("보는 멤버(viewerResultId)만 다르면 created 로 별개의 행을 만든다", async () => {
      const store = await empty();
      const group = { product: "group-deep", subjectId: "group-1", periodKey: "2027", amount: 3000 } as const;
      const first = await create(store, { ...group, viewerResultId: "result-a" });

      const second = await create(store, { ...group, viewerResultId: "result-b" });

      expect(second.status).toBe("created");
      expect(second.purchase.id).not.toBe(first.purchase.id);
      expect(await store.listGroupDeepPurchases("group-1")).toHaveLength(2);
    });

    it("같은 입력으로 동시에 두 번 부르면 행은 하나이고 두 결과의 id 가 같다", async () => {
      const store = await empty();

      const [a, b] = await Promise.all([create(store), create(store)]);

      expect(a.purchase.id).toBe(b.purchase.id);
      expect(await rowsOf(store)).toHaveLength(1);
    });

    const seed = options.seed;
    if (seed !== undefined) {
      it("열람 시각이 남은 환불 행만 있어도 created 로 새 id 의 행을 만든다", async () => {
        const refundedOpened: PurchaseRecord = purchaseRecord({
          id: "refunded-opened",
          product: "week-deep",
          subjectId: "match-1",
          periodKey: WEEK,
          viewerResultId: null,
          paymentKey: "payment-refunded-opened",
          openedAt: FIRST_OPEN_AT,
          refundedAt: REFUNDED_AT,
          refundInquiryAt: REFUNDED_AT,
          refundClaimedAt: REFUNDED_AT,
        });
        const store = await seed([refundedOpened]);

        const result = await create(store);

        expect(result.status).toBe("created");
        expect(result.purchase.id).not.toBe("refunded-opened");
      });
    }
  });
}
