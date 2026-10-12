/**
 * 배포 때 열람 시각 채우기와 구매 시각 목록 시험 사례다.
 * 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다.
 * 세 구현이 같은 구매에 같은 답을 내는지 보려는 것이라 기대값은 구현마다 같다.
 * 단언은 `PurchaseStore` 공개 메서드로만 한다. 구현 안쪽 상태는 보지 않는다.
 */

import { describe, expect, it } from "vitest";

import type { PurchaseRecord, PurchaseStore, PurchaseTimes } from "@/server/purchases/purchase-store";

import { CLAIMED_AT, CONFIRMED_AT, FIRST_OPEN_AT, REFUNDED_AT, purchaseRecord, type SeedStore } from "./store-fixtures";

/** 채우기 기준 배포 시각이다. 다른 시각 상수보다 뒤라 시드한 시각은 모두 배포 앞이다. */
const DEPLOYED_AT = new Date("2026-11-03T00:00:00.000Z");

/** 한 시험에 구매를 여럿 시드할 때 쓴다. id·대상·결제 아이디가 이름마다 달라 표의 유일 제약에 걸리지 않는다. */
function named(name: string, overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return purchaseRecord({
    id: `purchase-${name}`,
    subjectId: `subject-${name}`,
    paymentKey: `payment-${name}`,
    ...overrides,
  });
}

/** 칸 순서를 고정한 문자열로 바꾼다. 구매 id 가 없는 목록을 순서와 상관없이 견주려는 것이다. */
function timesKey(times: PurchaseTimes): string {
  return JSON.stringify([
    times.product,
    times.paymentConfirmedAt,
    times.openedAt,
    times.refundedAt,
    times.refundClaimedAt,
  ]);
}

async function openedAtsOf(store: PurchaseStore, rows: Record<string, PurchaseRecord>): Promise<Record<string, Date | null>> {
  const entries = await Promise.all(
    Object.entries(rows).map(async ([name, row]) => [name, (await store.findById(row.id))?.openedAt ?? null] as const),
  );
  return Object.fromEntries(entries);
}

export function registerBackfillCases(label: string, seed: SeedStore): void {
  describe(`${label}의 backfillOpenedAt`, () => {
    // 배포 직전 1ms 와 정확히 배포 시각과 배포 직후 1ms 를 함께 둬서 비교 방향이 바뀌면 드러나게 한다.
    const rows: Record<string, PurchaseRecord> = {
      beforeLuck: named("before-luck", { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT }),
      beforeMatch: named("before-match", {
        product: "match-deep",
        paymentConfirmedAt: new Date(DEPLOYED_AT.getTime() - 1),
      }),
      unconfirmed: named("unconfirmed", { paymentConfirmedAt: null }),
      alreadyOpened: named("already-opened", { openedAt: FIRST_OPEN_AT }),
      atDeploy: named("at-deploy", { paymentConfirmedAt: DEPLOYED_AT }),
      afterDeploy: named("after-deploy", { paymentConfirmedAt: new Date(DEPLOYED_AT.getTime() + 1) }),
    };

    it("처음 부르면 배포 시각 앞에 결제가 확인된 열지 않은 구매 둘만 열람 시각을 배포 시각으로 채우고 updated 2 를 돌려준다", async () => {
      const store = await seed(Object.values(rows));

      const result = await store.backfillOpenedAt(DEPLOYED_AT);
      const openedAts = await openedAtsOf(store, rows);

      expect(result).toEqual({ updated: 2 });
      expect(openedAts).toEqual({
        beforeLuck: DEPLOYED_AT,
        beforeMatch: DEPLOYED_AT,
        unconfirmed: null,
        alreadyOpened: FIRST_OPEN_AT,
        atDeploy: null,
        afterDeploy: null,
      });
    });

    it("같은 배포 시각으로 다시 부르면 updated 0 을 돌려주고 채워 둔 열람 시각을 바꾸지 않는다", async () => {
      const store = await seed(Object.values(rows));
      await store.backfillOpenedAt(DEPLOYED_AT);

      const result = await store.backfillOpenedAt(DEPLOYED_AT);
      const openedAts = await openedAtsOf(store, rows);

      expect(result).toEqual({ updated: 0 });
      expect(openedAts.beforeLuck).toEqual(DEPLOYED_AT);
      expect(openedAts.beforeMatch).toEqual(DEPLOYED_AT);
    });
  });

  describe(`${label}의 listPurchaseTimes`, () => {
    it("배포 시각과 상관없이 모든 구매의 시각을 돌려주고 결제 확인 전 구매는 결제 확인 시각이 null 이다", async () => {
      const store = await seed([
        named("plain"),
        named("opened", { product: "match-deep", openedAt: FIRST_OPEN_AT }),
        named("claimed", { refundClaimedAt: CLAIMED_AT }),
        named("refunded", { refundedAt: REFUNDED_AT, refundClaimedAt: CLAIMED_AT }),
        named("unconfirmed", { paymentConfirmedAt: null }),
      ]);
      const expected: PurchaseTimes[] = [
        { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: null, refundedAt: null, refundClaimedAt: null },
        { product: "match-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: FIRST_OPEN_AT, refundedAt: null, refundClaimedAt: null },
        { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: null, refundedAt: null, refundClaimedAt: CLAIMED_AT },
        { product: "luck-deep", paymentConfirmedAt: CONFIRMED_AT, openedAt: null, refundedAt: REFUNDED_AT, refundClaimedAt: CLAIMED_AT },
        { product: "luck-deep", paymentConfirmedAt: null, openedAt: null, refundedAt: null, refundClaimedAt: null },
      ];

      const times = await store.listPurchaseTimes();

      expect(times.map(timesKey).sort()).toEqual(expected.map(timesKey).sort());
    });
  });
}
