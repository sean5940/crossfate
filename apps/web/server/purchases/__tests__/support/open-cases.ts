/**
 * `markOpened` 시험 사례다. 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다.
 * 세 구현이 같은 구매에 같은 답을 내는지 보려는 것이라 기대값은 구현마다 같다.
 * 단언은 `PurchaseStore` 공개 메서드(`markOpened`·`findById`)로만 한다.
 */

import { describe, expect, it } from "vitest";

import type { MarkOpenedResult, PurchaseRecord } from "@/server/purchases/purchase-store";

import {
  CLAIMED_AT,
  FIRST_OPEN_AT,
  LATER_OPEN_AT,
  PURCHASE_ID,
  REFUNDED_AT,
  purchaseRecord,
  type SeedStore,
} from "./store-fixtures";

function openedAtOf(result: MarkOpenedResult): Date | null {
  return result.result === "not_openable" ? null : result.openedAt;
}

// 환불 처리 중 표시도 시드로 심는다. 표시를 선점하는 claimRefund 는 이 사례의 대상이 아니다.
const refusals: { name: string; overrides: Partial<PurchaseRecord>; expected: MarkOpenedResult; openedAt: Date | null }[] = [
  {
    name: "환불 처리 중 표시가 선 구매를 열면 refund_in_progress 로 거절하고 열람 시각을 남기지 않는다",
    overrides: { refundClaimedAt: CLAIMED_AT },
    expected: { result: "not_openable", reason: "refund_in_progress" },
    openedAt: null,
  },
  {
    name: "결제 확인 전 구매를 열면 not_confirmed 로 거절하고 열람 시각을 남기지 않는다",
    overrides: { paymentConfirmedAt: null },
    expected: { result: "not_openable", reason: "not_confirmed" },
    openedAt: null,
  },
  {
    name: "환불된 구매를 열면 refunded 로 거절하고 열람 시각을 남기지 않는다",
    overrides: { refundedAt: REFUNDED_AT },
    expected: { result: "not_openable", reason: "refunded" },
    openedAt: null,
  },
  {
    // 열람 시각이 있다고 already_opened 로 답하면 환불된 구매에 본문이 나간다.
    name: "열람 시각이 있는 환불된 구매를 열면 refunded 로 거절하고 열람 시각은 그대로 둔다",
    overrides: { refundedAt: REFUNDED_AT, openedAt: FIRST_OPEN_AT },
    expected: { result: "not_openable", reason: "refunded" },
    openedAt: FIRST_OPEN_AT,
  },
];

export function registerOpenCases(label: string, seed: SeedStore): void {
  describe(`${label}의 markOpened`, () => {
    // 둘 중 어느 쪽이 먼저 쓰는지는 구현마다 다를 수 있어서 어느 시각이 남는지는 보지 않는다.
    it("같은 구매를 동시에 두 번 열면 opened 하나와 already_opened 하나가 나오고 열람 시각이 하나로 모인다", async () => {
      const store = await seed([purchaseRecord()]);

      const [first, second] = await Promise.all([
        store.markOpened(PURCHASE_ID, FIRST_OPEN_AT),
        store.markOpened(PURCHASE_ID, new Date(FIRST_OPEN_AT.getTime() + 1)),
      ]);
      const stored = await store.findById(PURCHASE_ID);

      expect([first.result, second.result].sort()).toEqual(["already_opened", "opened"]);
      expect(openedAtOf(first)).not.toBeNull();
      expect(openedAtOf(second)).toEqual(openedAtOf(first));
      expect(stored?.openedAt).toEqual(openedAtOf(first));
    });

    it("한 시간 뒤 다시 열면 already_opened 와 처음 열람 시각을 돌려주고 저장된 시각을 바꾸지 않는다", async () => {
      const store = await seed([purchaseRecord()]);
      await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);

      const second = await store.markOpened(PURCHASE_ID, LATER_OPEN_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(second).toEqual({ result: "already_opened", openedAt: FIRST_OPEN_AT });
      expect(stored?.openedAt).toEqual(FIRST_OPEN_AT);
    });

    for (const { name, overrides, expected, openedAt } of refusals) {
      it(name, async () => {
        const store = await seed([purchaseRecord(overrides)]);

        const result = await store.markOpened(PURCHASE_ID, FIRST_OPEN_AT);
        const stored = await store.findById(PURCHASE_ID);

        expect(result).toEqual(expected);
        expect(stored?.openedAt ?? null).toEqual(openedAt);
      });
    }

    it("없는 구매를 열면 not_confirmed 로 거절한다", async () => {
      const store = await seed([purchaseRecord()]);

      const result = await store.markOpened("purchase-missing", FIRST_OPEN_AT);

      expect(result).toEqual({ result: "not_openable", reason: "not_confirmed" });
    });
  });
}
