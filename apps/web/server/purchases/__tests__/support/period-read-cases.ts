/**
 * 기간 상품 행을 고르고 결제를 확인하고 목록으로 읽는 저장소 계약 시험 사례다 (TASK-3 V3).
 * `period-create-cases.ts` 와 같은 사례 묶음을 이루고, 메모리·D1·파일 구현의 시험 파일이 함께 등록한다.
 */

import { describe, expect, it } from "vitest";

import type { PurchaseStore } from "@/server/purchases/purchase-store";

import {
  LATER_PAID_AT,
  LATEST_PAID_AT,
  OLDER_WEEK,
  PAID_AT,
  STARTED_AT,
  WEEK,
  create,
  rowsOf,
  settle,
  settleAndRefund,
} from "./period-case-helpers";
import { FIRST_OPEN_AT } from "./store-fixtures";

export function registerPeriodReadCases(label: string, empty: () => Promise<PurchaseStore>): void {
  describe(`${label}의 기간 행 고르기와 결제 확인`, () => {
    it("결제 확인 전 행만 있으면 findPeriodPurchase 는 null 이다", async () => {
      const store = await empty();
      await create(store);

      expect(await store.findPeriodPurchase({ product: "week-deep", subjectId: "match-1", periodKey: WEEK })).toBeNull();
    });

    it("환불된 행만 있으면 findPeriodPurchase 는 null 이다", async () => {
      const store = await empty();
      const first = await create(store);
      await settleAndRefund(store, first.purchase.id);

      expect(await store.findPeriodPurchase({ product: "week-deep", subjectId: "match-1", periodKey: WEEK })).toBeNull();
    });

    it("결제를 확인한 행은 findPeriodPurchase 가 돌려주고 열면 열람 시각이 붙은 같은 행을 돌려준다", async () => {
      const store = await empty();
      const first = await create(store);
      await settle(store, first.purchase.id);
      const query = { product: "week-deep", subjectId: "match-1", periodKey: WEEK } as const;

      const confirmed = await store.findPeriodPurchase(query);
      await store.markOpened(first.purchase.id, FIRST_OPEN_AT);
      const opened = await store.findPeriodPurchase(query);

      expect(confirmed).toMatchObject({ id: first.purchase.id, paymentConfirmedAt: PAID_AT, openedAt: null });
      expect(opened).toMatchObject({ id: first.purchase.id, openedAt: FIRST_OPEN_AT });
    });

    it("보는 멤버가 다르면 findPeriodPurchase 는 그 멤버의 행만 돌려준다", async () => {
      const store = await empty();
      const group = { product: "group-deep", subjectId: "group-1", periodKey: "2027", amount: 3000 } as const;
      const a = await create(store, { ...group, viewerResultId: "result-a" });
      const b = await create(store, { ...group, viewerResultId: "result-b" });
      await settle(store, a.purchase.id);
      await settle(store, b.purchase.id, LATER_PAID_AT);

      const found = await store.findPeriodPurchase({ ...group, viewerResultId: "result-b" });

      expect(found?.id).toBe(b.purchase.id);
    });

    it("결제 확인은 기간 키를 바꾸지 않고 두 번째 확인은 settled false 이며 첫 결제 키를 남긴다", async () => {
      const store = await empty();
      const first = await create(store);

      const firstSettle = await store.settlePeriodPurchase({ purchaseId: first.purchase.id, paymentKey: "payment-first", paidAt: PAID_AT });
      const secondSettle = await store.settlePeriodPurchase({ purchaseId: first.purchase.id, paymentKey: "payment-second", paidAt: LATER_PAID_AT });
      const row = await store.findById(first.purchase.id);

      expect(firstSettle).toEqual({ settled: true });
      expect(secondSettle).toEqual({ settled: false });
      expect(row).toMatchObject({ periodKey: WEEK, paymentKey: "payment-first", paymentConfirmedAt: PAID_AT });
    });

    it("없는 구매 id 로 결제를 확인하면 settled false 다", async () => {
      const store = await empty();

      expect(await settle(store, "no-such-purchase")).toEqual({ settled: false });
    });
  });

  describe(`${label}의 기간 행 목록과 스냅숏`, () => {
    it("목록은 기간 키 내림차순이고 같은 기간은 결제 시각 오름차순이며 환불된 행도 든다", async () => {
      const store = await empty();
      const olderWeek = await create(store, { periodKey: OLDER_WEEK });
      await settle(store, olderWeek.purchase.id, LATEST_PAID_AT);
      const refundedFirst = await create(store);
      await settleAndRefund(store, refundedFirst.purchase.id, PAID_AT);
      const boughtAgain = await create(store);
      await settle(store, boughtAgain.purchase.id, LATER_PAID_AT);

      const rows = await rowsOf(store);

      expect(rows.map((row) => row.id)).toEqual([refundedFirst.purchase.id, boughtAgain.purchase.id, olderWeek.purchase.id]);
    });

    it("다른 대상이나 다른 상품의 행은 목록에 들지 않는다", async () => {
      const store = await empty();
      const mine = await create(store);
      await create(store, { subjectId: "match-2" });
      await create(store, { product: "year-deep", periodKey: "2026", amount: 5000 });

      const rows = await rowsOf(store);

      expect(rows.map((row) => row.id)).toEqual([mine.purchase.id]);
    });

    it("그룹 구매 목록은 그 그룹의 group-deep 행만 돌려준다", async () => {
      const store = await empty();
      const group = { product: "group-deep", periodKey: "2027", amount: 3000 } as const;
      const inGroup = await create(store, { ...group, subjectId: "group-1", viewerResultId: "result-a" });
      await create(store, { ...group, subjectId: "group-2", viewerResultId: "result-a" });
      await create(store, { subjectId: "group-1" });

      const rows = await store.listGroupDeepPurchases("group-1");

      expect(rows.map((row) => row.id)).toEqual([inGroup.purchase.id]);
    });

    it("스냅숏은 처음엔 null 이고 두 번째로 넣어도 처음 내용을 유지한다", async () => {
      const store = await empty();
      const first = await create(store);

      const before = await store.getDeepSnapshot(first.purchase.id);
      await store.putDeepSnapshot(first.purchase.id, "첫 내용", STARTED_AT);
      await store.putDeepSnapshot(first.purchase.id, "둘째 내용", PAID_AT);
      const after = await store.getDeepSnapshot(first.purchase.id);

      expect(before).toBeNull();
      expect(after).toBe("첫 내용");
    });
  });
}
