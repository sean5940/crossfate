/**
 * luck-deep·match-deep 행에 기간 상품 행을 섞은 저장소에서 기존 판정이 그대로인지 보는 사례다 (TASK-3 V5).
 * 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다.
 * 기간 상품 행은 열람 시각 채우기와 구매 시각 목록, 대상 id 로 읽는 조회에 끼어들면 안 된다.
 */

import { describe, expect, it } from "vitest";

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { purchaseRecord, type SeedStore } from "./store-fixtures";

const DEPLOYED_AT = new Date("2026-11-03T00:00:00.000Z");

/** 같은 대상 id 를 네 상품이 함께 쓴다. 상품 칸이 다르면 표의 유일 규칙에 걸리지 않는다. */
const SHARED_SUBJECT = "subject-shared";

function mixedRows(): PurchaseRecord[] {
  return [
    purchaseRecord({ id: "mixed-luck", product: "luck-deep", subjectId: SHARED_SUBJECT, paymentKey: "payment-luck" }),
    purchaseRecord({ id: "mixed-match", product: "match-deep", subjectId: SHARED_SUBJECT, paymentKey: "payment-match" }),
    purchaseRecord({
      id: "mixed-week",
      product: "week-deep",
      subjectId: SHARED_SUBJECT,
      periodKey: "2026-10-12",
      viewerResultId: null,
      paymentKey: "payment-week",
    }),
    purchaseRecord({
      id: "mixed-year",
      product: "year-deep",
      subjectId: SHARED_SUBJECT,
      periodKey: "2026",
      viewerResultId: null,
      paymentKey: "payment-year",
    }),
  ];
}

export function registerMixedProductCases(label: string, seed: SeedStore): void {
  describe(`${label}에 기간 상품 행이 섞여 있을 때`, () => {
    it("열람 시각 채우기는 luck-deep·match-deep 행 둘만 채우고 기간 상품 행의 열람 시각은 비워 둔다", async () => {
      const store = await seed(mixedRows());

      const result = await store.backfillOpenedAt(DEPLOYED_AT);
      const openedAts = await Promise.all(
        mixedRows().map(async (row) => [row.id, (await store.findById(row.id))?.openedAt ?? null] as const),
      );

      expect(result).toEqual({ updated: 2 });
      expect(Object.fromEntries(openedAts)).toEqual({
        "mixed-luck": DEPLOYED_AT,
        "mixed-match": DEPLOYED_AT,
        "mixed-week": null,
        "mixed-year": null,
      });
    });

    it("구매 시각 목록은 luck-deep·match-deep 행만 내고 기간 상품 행은 내지 않는다", async () => {
      const store = await seed(mixedRows());

      const times = await store.listPurchaseTimes();

      expect(times.map((time) => time.product).sort()).toEqual(["luck-deep", "match-deep"]);
    });

    it("대상 id 로 읽으면 같은 대상 id 를 쓰는 기간 상품 행이 아니라 그 상품의 행을 돌려준다", async () => {
      const store = await seed(mixedRows());

      const luck = await store.findBySubject("luck-deep", SHARED_SUBJECT);
      const match = await store.findBySubject("match-deep", SHARED_SUBJECT);

      expect([luck?.id, match?.id]).toEqual(["mixed-luck", "mixed-match"]);
    });
  });
}
