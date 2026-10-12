/**
 * 인수 테스트가 함께 쓰는 기준 시각(times.ts)과 구매 시드(purchase-rows.ts)가 약속한 값을 내는지 확인하는 파일이다.
 * 시각은 UTC `Z` 꼴 문자열로 견준다. 기대값은 지원 모듈의 상수를 쓰지 않고 글자 그대로 적었다.
 * 환산 계수가 틀렸을 때 기대값이 같이 움직여 통과하는 일을 막으려는 것이다.
 */

import { afterEach, describe, expect, it } from "vitest";

import {
  makePurchaseRecord,
  openedPurchase,
  preOpenPurchase,
  refundClaimedPurchase,
  refundedPurchase,
  unconfirmedPurchase,
} from "./support/purchase-rows";
import { C, plus } from "./support/times";

const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

const iso = (date: Date | null) => date?.toISOString() ?? null;

describe("env: 기준 시각 C 와 시간 더하기", () => {
  it("env: 기준 시각 C 는 UTC 로 2026-11-02T01:00:00.000Z 다", () => {
    expect(C.toISOString()).toBe("2026-11-02T01:00:00.000Z");
  });

  it("env: plus 는 1일 2시간 3분 4초 5밀리초를 각각 환산해 더한다", () => {
    const result = plus(C, { days: 1, hours: 2, minutes: 3, seconds: 4, ms: 5 });

    expect(result.toISOString()).toBe("2026-11-03T03:03:04.005Z");
  });

  it("env: 서머타임이 끝나는 미국 동부 시간대에서도 plus 로 2일을 더하면 정확히 48시간 뒤다", () => {
    process.env.TZ = "America/New_York";

    const result = plus(new Date("2026-10-31T12:00:00Z"), { days: 2 });

    expect(result.toISOString()).toBe("2026-11-02T12:00:00.000Z");
  });
});

describe("env: 구매 시드", () => {
  it("env: makePurchaseRecord 는 기본으로 luck-deep 표준 subjectId 의 결제 확인된 구매를 만든다", () => {
    expect(makePurchaseRecord()).toEqual({
      id: "purchase-luck-deep-luck-subject-a",
      product: "luck-deep",
      subjectId: "luck-subject-a",
      amount: 9900,
      paymentKey: "payment-luck-deep-luck-subject-a",
      paymentConfirmedAt: new Date("2026-11-02T01:00:00.000Z"),
      openedAt: null,
      refundedAt: null,
      refundInquiryAt: null,
      refundClaimedAt: null,
    });
  });

  it("env: 상품만 match-deep 으로 주면 subjectId 도 match-deep 의 표준 subjectId 가 된다", () => {
    const record = makePurchaseRecord({ product: "match-deep" });

    expect([record.id, record.subjectId]).toEqual(["purchase-match-deep-match-subject-a", "match-subject-a"]);
  });

  it("env: 변형 시드는 이름이 가리키는 시각 칸 하나만 채우고 그 시각을 안 주면 C 에서 1시간 뒤다", () => {
    const columns = (record: ReturnType<typeof makePurchaseRecord>) => ({
      confirmed: iso(record.paymentConfirmedAt),
      opened: iso(record.openedAt),
      refunded: iso(record.refundedAt),
      claimed: iso(record.refundClaimedAt),
    });
    const confirmed = "2026-11-02T01:00:00.000Z";
    const oneHourLater = "2026-11-02T02:00:00.000Z";

    expect({
      preOpen: columns(preOpenPurchase()),
      unconfirmed: columns(unconfirmedPurchase()),
      opened: columns(openedPurchase()),
      refunded: columns(refundedPurchase()),
      claimed: columns(refundClaimedPurchase()),
    }).toEqual({
      preOpen: { confirmed, opened: null, refunded: null, claimed: null },
      unconfirmed: { confirmed: null, opened: null, refunded: null, claimed: null },
      opened: { confirmed, opened: oneHourLater, refunded: null, claimed: null },
      refunded: { confirmed, opened: null, refunded: oneHourLater, claimed: null },
      claimed: { confirmed, opened: null, refunded: null, claimed: oneHourLater },
    });
  });
});
