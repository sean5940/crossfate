// @vitest-environment node
/**
 * 구매 seed 도우미가 다섯 상태의 칸 값과 세 상품의 기본값을 계획대로 내고,
 * 같은 기간에 환불 안 된 행 둘인 seed 를 거절하는지 확인한다.
 */

import { describe, expect, it } from "vitest";

import { PERIOD_DEFAULTS, assertNoLiveDuplicate, purchaseSeed } from "./support/purchases";

describe("env: 구매 seed 다섯 상태", () => {
  it("env: 결제 확인 전 행은 결제 확인 시각과 결제 키와 열람 시각과 환불 시각이 모두 비어 있다", () => {
    const row = purchaseSeed("week-deep", "pending");

    expect(row.paymentConfirmedAt).toBeNull();
    expect(row.paymentKey).toBe("");
    expect(row.openedAt).toBeNull();
    expect(row.refundedAt).toBeNull();
  });

  it("env: 결제 확인 행과 열기 전 행은 결제 확인 시각이 있고 열람 시각과 환불 시각이 비어 있다", () => {
    for (const state of ["confirmed", "preOpen"] as const) {
      const row = purchaseSeed("week-deep", state);

      expect(row.paymentConfirmedAt).toEqual(PERIOD_DEFAULTS["week-deep"].paidAt);
      expect(row.paymentKey).not.toBe("");
      expect(row.openedAt).toBeNull();
      expect(row.refundedAt).toBeNull();
    }
  });

  it("env: 연 구매 행은 결제 확인 시각 1시간 뒤의 열람 시각이 있고 환불 시각은 비어 있다", () => {
    const row = purchaseSeed("week-deep", "opened");

    expect(row.openedAt?.getTime()).toBe((row.paymentConfirmedAt?.getTime() ?? 0) + 3_600_000);
    expect(row.refundedAt).toBeNull();
  });

  it("env: 환불됨 행은 환불 시각이 있고 결제 확인 시각이 그대로 남으며 열람 시각이 필요하면 overrides 로 준다", () => {
    const plain = purchaseSeed("week-deep", "refunded");
    const opened = purchaseSeed("week-deep", "refunded", { openedAt: new Date("2026-10-13T02:00:00Z") });

    expect(plain.refundedAt).not.toBeNull();
    expect(plain.paymentConfirmedAt).not.toBeNull();
    expect(plain.openedAt).toBeNull();
    expect(opened.openedAt?.toISOString()).toBe("2026-10-13T02:00:00.000Z");
  });

  it("env: 상태가 다르면 행 id 가 다르다", () => {
    const states = ["pending", "confirmed", "preOpen", "opened", "refunded"] as const;

    const ids = states.map((state) => purchaseSeed("week-deep", state).id);

    expect(new Set(ids).size).toBe(5);
  });
});

describe("env: 구매 seed 세 상품 기본값", () => {
  it("env: 이번 주 상세는 m-fc-x 의 2026-10-12 주 1000원이고 멤버 칸이 비어 있다", () => {
    const row = purchaseSeed("week-deep", "preOpen");

    expect([row.subjectId, row.periodKey, row.viewerResultId, row.amount]).toEqual(["m-fc-x", "2026-10-12", null, 1000]);
  });

  it("env: 올해 상세는 r-x 의 2026 1000원이고 멤버 칸이 비어 있다", () => {
    const row = purchaseSeed("year-deep", "preOpen");

    expect([row.subjectId, row.periodKey, row.viewerResultId, row.amount]).toEqual(["r-x", "2026", null, 1000]);
  });

  it("env: 그룹 상세는 그룹 G 의 2027 이고 멤버가 r-b 이며 결제 확인이 2027-03-01 10:00 KST 다", () => {
    const row = purchaseSeed("group-deep", "preOpen");

    expect([row.subjectId, row.periodKey, row.viewerResultId, row.amount]).toEqual(["gfcaaaaaa2", "2027", "r-b", 1000]);
    expect(row.paymentConfirmedAt?.toISOString()).toBe("2027-03-01T01:00:00.000Z");
  });

  it("env: luck-deep 과 match-deep 행은 기간 키와 멤버 칸이 null 이고 9900원이다", () => {
    for (const product of ["luck-deep", "match-deep"] as const) {
      const row = purchaseSeed(product, "preOpen");

      expect([row.periodKey, row.viewerResultId, row.amount]).toEqual([null, null, 9900]);
    }
  });

  it("env: overrides 로 준 기간 키와 멤버가 기본값을 대신한다", () => {
    const row = purchaseSeed("group-deep", "opened", { periodKey: "2028", viewerResultId: "r-c" });

    expect([row.periodKey, row.viewerResultId]).toEqual(["2028", "r-c"]);
  });
});

describe("env: 같은 기간 환불 안 된 행 둘 거절", () => {
  it("env: 같은 기간의 환불 안 된 행 둘이면 두 행의 id 를 밝히고 던진다", () => {
    const first = purchaseSeed("week-deep", "preOpen");
    const second = purchaseSeed("week-deep", "pending");

    expect(() => assertNoLiveDuplicate([first, second])).toThrow(`${first.id}, ${second.id}`);
  });

  it("env: 하나는 환불됨이면 같은 기간이어도 거절하지 않는다", () => {
    const rows = [purchaseSeed("week-deep", "refunded"), purchaseSeed("week-deep", "preOpen")];

    expect(() => assertNoLiveDuplicate(rows)).not.toThrow();
  });

  it("env: 기간 키가 없는 두 상품 행은 하나가 환불됐어도 같은 대상이면 거절한다", () => {
    const rows = [purchaseSeed("match-deep", "refunded"), purchaseSeed("match-deep", "preOpen")];

    expect(() => assertNoLiveDuplicate(rows)).toThrow("purchases_period_uq");
  });

  it("env: 기간이나 멤버나 대상이 다르면 환불 안 된 행이 여럿이어도 거절하지 않는다", () => {
    const rows = [
      purchaseSeed("week-deep", "preOpen"),
      purchaseSeed("week-deep", "preOpen", { periodKey: "2026-10-19" }),
      purchaseSeed("week-deep", "preOpen", { subjectId: "m-fc-y" }),
      purchaseSeed("group-deep", "preOpen"),
      purchaseSeed("group-deep", "preOpen", { viewerResultId: "r-c" }),
    ];

    expect(() => assertNoLiveDuplicate(rows)).not.toThrow();
  });
});
