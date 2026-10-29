import { describe, expect, it } from "vitest";

import { explainClaimMiss, explainOpenMiss, isBackfillTarget, readStoredTime } from "@/server/purchases/purchase-rules";
import type { ClaimRefundResult, MarkOpenedResult, PurchaseRecord } from "@/server/purchases/purchase-store";

const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");
const OPENED_AT = new Date("2026-11-02T02:00:00.000Z");
const MARKED_AT = new Date("2026-11-02T03:00:00.000Z");

// 결제가 확인됐고 아무 표시도 없는 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: "p-1",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 4900,
    paymentKey: "pay-1",
    paymentConfirmedAt: CONFIRMED_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...overrides,
  };
}

describe("열기 실패 까닭 판정", () => {
  // 앞 조건에 걸리면 뒤 조건은 보지 않으므로 순서가 바뀌면 같은 구매가 다른 까닭을 받는다.
  // 환불된 구매는 열람 시각이나 처리 중 표시가 있어도 환불로 답해야 본문이 나가지 않는다.
  const cases: { name: string; record: PurchaseRecord | null; expected: MarkOpenedResult | null }[] = [
    {
      name: "없는 구매는 not_confirmed 를 돌려준다",
      record: null,
      expected: { result: "not_openable", reason: "not_confirmed" },
    },
    {
      name: "결제 확인 시각이 없는 구매는 not_confirmed 를 돌려준다",
      record: purchase({ paymentConfirmedAt: null }),
      expected: { result: "not_openable", reason: "not_confirmed" },
    },
    {
      name: "환불 시각과 열람 시각이 함께 있으면 refunded 를 돌려준다",
      record: purchase({ refundedAt: MARKED_AT, openedAt: OPENED_AT }),
      expected: { result: "not_openable", reason: "refunded" },
    },
    {
      name: "환불이 끝났는데 처리 중 표시가 남아 있어도 refunded 를 돌려준다",
      record: purchase({ refundedAt: MARKED_AT, refundClaimedAt: OPENED_AT }),
      expected: { result: "not_openable", reason: "refunded" },
    },
    {
      name: "처리 중 표시와 열람 시각이 함께 있으면 refund_in_progress 를 돌려준다",
      record: purchase({ refundClaimedAt: MARKED_AT, openedAt: OPENED_AT }),
      expected: { result: "not_openable", reason: "refund_in_progress" },
    },
    {
      name: "열람 시각만 있으면 already_opened 와 그 열람 시각을 돌려준다",
      record: purchase({ openedAt: OPENED_AT }),
      expected: { result: "already_opened", openedAt: OPENED_AT },
    },
    {
      name: "아무 표시가 없는 결제 확인 구매는 열 수 있어서 null 을 돌려준다",
      record: purchase(),
      expected: null,
    },
  ];

  for (const { name, record, expected } of cases) {
    it(name, () => {
      expect(explainOpenMiss(record)).toEqual(expected);
    });
  }
});

describe("환불 선점 실패 까닭 판정", () => {
  // 환불이 끝난 구매는 처리 중 표시도 남는다(completeRefund 는 그 표시를 지우지 않는다).
  // 환불 시각과 열람 시각을 처리 중 표시보다 먼저 봐야 이미 끝난 일에 취소 요청이 다시 나가지 않는다.
  const cases: { name: string; record: PurchaseRecord | null; expected: Exclude<ClaimRefundResult, "claimed"> | null }[] =
    [
      {
        name: "없는 구매는 already_refunded 를 돌려준다",
        record: null,
        expected: "already_refunded",
      },
      {
        name: "결제 확인 시각이 없는 구매는 already_refunded 를 돌려준다",
        record: purchase({ paymentConfirmedAt: null }),
        expected: "already_refunded",
      },
      {
        name: "환불 시각과 열람 시각이 함께 있으면 already_refunded 를 돌려준다",
        record: purchase({ refundedAt: MARKED_AT, openedAt: OPENED_AT }),
        expected: "already_refunded",
      },
      {
        name: "환불이 끝났는데 처리 중 표시가 남아 있으면 already_refunded 를 돌려준다",
        record: purchase({ refundedAt: MARKED_AT, refundClaimedAt: OPENED_AT }),
        expected: "already_refunded",
      },
      {
        name: "열람 시각과 처리 중 표시가 함께 있으면 opened 를 돌려준다",
        record: purchase({ openedAt: OPENED_AT, refundClaimedAt: MARKED_AT }),
        expected: "opened",
      },
      {
        name: "처리 중 표시만 있으면 claim_in_progress 를 돌려준다",
        record: purchase({ refundClaimedAt: MARKED_AT }),
        expected: "claim_in_progress",
      },
      {
        name: "아무 표시가 없는 결제 확인 구매는 선점할 수 있어서 null 을 돌려준다",
        record: purchase(),
        expected: null,
      },
    ];

  for (const { name, record, expected } of cases) {
    it(name, () => {
      expect(explainClaimMiss(record)).toEqual(expected);
    });
  }
});

describe("열람 시각 채우기 대상 판정", () => {
  const deployedAt = new Date("2026-11-02T00:00:00.000Z");
  const before = (ms: number) => new Date(deployedAt.getTime() - ms);

  // 엄격히 앞선 결제만 대상이다. 같은 순간까지 넣으면 배포 뒤에 확인된 결제를 열린 것으로 채울 수 있다.
  it("결제 확인이 배포 시각보다 1ms 앞서면 대상이다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(1) }), deployedAt)).toBe(true);
  });

  it("결제 확인이 배포 시각과 정확히 같으면 대상이 아니다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(0) }), deployedAt)).toBe(false);
  });

  it("결제 확인이 배포 시각보다 1ms 뒤면 대상이 아니다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(-1) }), deployedAt)).toBe(false);
  });

  it("결제 확인 시각이 없으면 대상이 아니다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: null }), deployedAt)).toBe(false);
  });

  it("이미 열람 시각이 있으면 대상이 아니다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(1), openedAt: OPENED_AT }), deployedAt)).toBe(false);
  });

  // 배포 전에 환불된 구매도 열람 시각을 받는다. 열기는 환불 시각을 먼저 보므로 열리지는 않는다.
  it("환불 시각이 있어도 대상이다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(1), refundedAt: MARKED_AT }), deployedAt)).toBe(true);
  });

  it("처리 중 표시가 있어도 대상이다", () => {
    expect(isBackfillTarget(purchase({ paymentConfirmedAt: before(1), refundClaimedAt: MARKED_AT }), deployedAt)).toBe(
      true,
    );
  });
});

describe("저장된 시각 읽기", () => {
  // 빈 칸을 new Date(null) 처럼 읽으면 1970년이 되어 열람한 구매로 오해한다.
  it("null, undefined, 빈 문자열은 null 로 읽는다", () => {
    expect(readStoredTime(null)).toBeNull();
    expect(readStoredTime(undefined)).toBeNull();
    expect(readStoredTime("")).toBeNull();
  });

  // 채우기 이전에 오프셋 꼴로 저장된 결제 시각이 있어서 두 꼴이 같은 순간이어야 한다.
  it("Z 꼴과 +09:00 꼴로 쓴 같은 순간은 같은 시각으로 읽는다", () => {
    expect(readStoredTime("2026-11-02T01:00:00.000Z")?.toISOString()).toBe("2026-11-02T01:00:00.000Z");
    expect(readStoredTime("2026-11-02T10:00:00+09:00")?.toISOString()).toBe("2026-11-02T01:00:00.000Z");
  });
});
