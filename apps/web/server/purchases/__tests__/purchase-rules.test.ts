import { describe, expect, it } from "vitest";

import {
  comparePeriodRows,
  explainClaimMiss,
  explainOpenMiss,
  isBackfillTarget,
  isLivePeriodRow,
  isPeriodProductValue,
  isStoredProduct,
  newPurchaseId,
  periodUniqueKey,
  pickPeriodPurchase,
  readStoredTime,
} from "@/server/purchases/purchase-rules";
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

describe("기간 행 고르기", () => {
  const at = (hour: number) => new Date(`2026-11-02T0${hour}:00:00.000Z`);
  const periodRow = (id: string, overrides: Partial<PurchaseRecord> = {}) =>
    purchase({ id, product: "week-deep", periodKey: "2026-10-26", paymentConfirmedAt: at(1), ...overrides });

  it("열람한 행이 있으면 결제가 더 이른 행이 있어도 가장 이른 열람 시각의 행을 고른다", () => {
    const earlyPaid = periodRow("early-paid", { paymentConfirmedAt: at(1) });
    const lateOpened = periodRow("late-opened", { paymentConfirmedAt: at(2), openedAt: at(5) });
    const earlyOpened = periodRow("early-opened", { paymentConfirmedAt: at(3), openedAt: at(4) });
    expect(pickPeriodPurchase([earlyPaid, lateOpened, earlyOpened])?.id).toBe("early-opened");
  });

  it("열람한 행이 없으면 가장 이른 결제 확인 시각의 행을 고른다", () => {
    const late = periodRow("late", { paymentConfirmedAt: at(3) });
    const early = periodRow("early", { paymentConfirmedAt: at(2) });
    expect(pickPeriodPurchase([late, early])?.id).toBe("early");
  });

  it("결제 확인 전 행과 환불된 행만 있으면 null 을 돌려준다", () => {
    const pending = periodRow("pending", { paymentConfirmedAt: null });
    const refunded = periodRow("refunded", { refundedAt: at(6), openedAt: at(4) });
    expect(pickPeriodPurchase([pending, refunded])).toBeNull();
  });

  it("환불된 행의 열람 시각이 더 이르더라도 환불되지 않은 행을 고른다", () => {
    const refunded = periodRow("refunded", { refundedAt: at(6), openedAt: at(2) });
    const alive = periodRow("alive", { openedAt: at(4) });
    expect(pickPeriodPurchase([refunded, alive])?.id).toBe("alive");
  });

  it("행이 없으면 null 을 돌려준다", () => {
    expect(pickPeriodPurchase([])).toBeNull();
  });
});

describe("기간 행 유일 규칙", () => {
  it("기간이 다르면 키가 다르다", () => {
    const a = purchase({ product: "week-deep", periodKey: "2026-10-19" });
    const b = purchase({ product: "week-deep", periodKey: "2026-10-26" });
    expect(periodUniqueKey(a)).not.toBe(periodUniqueKey(b));
  });

  it("멤버만 다르면 키가 다르다", () => {
    const a = purchase({ product: "group-deep", periodKey: "2026", viewerResultId: "r-1" });
    const b = purchase({ product: "group-deep", periodKey: "2026", viewerResultId: "r-2" });
    expect(periodUniqueKey(a)).not.toBe(periodUniqueKey(b));
  });

  it("기간 칸이 null 이든 비어 있든 같은 키다", () => {
    const withNull = purchase({ periodKey: null, viewerResultId: null });
    const withMissing = purchase();
    expect(periodUniqueKey(withNull)).toBe(periodUniqueKey(withMissing));
  });

  it("기간 키가 없는 행은 환불돼도 유일 규칙에 든다", () => {
    expect(isLivePeriodRow(purchase({ refundedAt: MARKED_AT }))).toBe(true);
  });

  it("기간 키가 있는 행은 환불이 끝나면 유일 규칙에서 빠진다", () => {
    expect(isLivePeriodRow(purchase({ periodKey: "2027", refundedAt: MARKED_AT }))).toBe(false);
  });

  it("기간 키가 있어도 환불 처리 중이기만 하면 유일 규칙에 든다", () => {
    expect(isLivePeriodRow(purchase({ periodKey: "2027", refundClaimedAt: MARKED_AT }))).toBe(true);
  });
});

describe("기간 행 정렬", () => {
  const row = (periodKey: string, hour: number) => ({
    periodKey,
    sortTime: new Date(`2026-11-02T0${hour}:00:00.000Z`),
  });

  it("기간 키가 큰 행이 앞에 온다", () => {
    const sorted = [row("2026-10-19", 1), row("2026-10-26", 1)].sort(comparePeriodRows);
    expect(sorted.map((r) => r.periodKey)).toEqual(["2026-10-26", "2026-10-19"]);
  });

  it("같은 기간이면 시각이 이른 행이 앞에 온다", () => {
    const sorted = [row("2026-10-26", 3), row("2026-10-26", 1)].sort(comparePeriodRows);
    expect(sorted.map((r) => r.sortTime.getUTCHours())).toEqual([1, 3]);
  });
});

describe("상품 칸 읽기", () => {
  it("저장하는 다섯 상품은 통과하고 그 밖의 값은 거절한다", () => {
    expect(["luck-deep", "match-deep", "week-deep", "year-deep", "group-deep"].every(isStoredProduct)).toBe(true);
    expect(isStoredProduct("month-deep")).toBe(false);
    expect(isStoredProduct(null)).toBe(false);
  });

  it("기간 상품 셋만 기간 상품으로 읽는다", () => {
    expect(isPeriodProductValue("week-deep")).toBe(true);
    expect(isPeriodProductValue("group-deep")).toBe(true);
    expect(isPeriodProductValue("luck-deep")).toBe(false);
  });
});

describe("구매 행 id", () => {
  it("8글자 [A-Za-z0-9_-] 이고 두 번 만들면 서로 다르다", () => {
    const first = newPurchaseId();
    expect(first).toMatch(/^[A-Za-z0-9_-]{8}$/);
    expect(newPurchaseId()).not.toBe(first);
  });
});
