import { describe, expect, it } from "vitest";

import { computeUnopenedRate, countRefundedAfterOpen } from "@/server/metrics/unopened-rate";
import type { PurchaseTimes } from "@/server/purchases/purchase-store";

const HOUR_MS = 60 * 60 * 1000;
const D = new Date("2026-11-01T10:00:00+09:00");
const M = new Date("2026-12-01T00:00:00+09:00");
// 배포 하루 뒤이고 측정 시각의 168시간 앞보다 한참 이르다. 경계를 보는 시험이 아닌 행은 이 시각에 결제한다.
const CONFIRMED = new Date(D.getTime() + 24 * HOUR_MS);

function after(base: Date, hours: number, extraMs = 0): Date {
  return new Date(base.getTime() + hours * HOUR_MS + extraMs);
}

// 시각 칸이 모두 비어 있는 luck-deep 행에서 시작해 필요한 칸만 채운다.
function row(overrides: Partial<PurchaseTimes> = {}): PurchaseTimes {
  return {
    product: "luck-deep",
    paymentConfirmedAt: null,
    openedAt: null,
    refundedAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

// 결제를 확인하고 한 시간 뒤에 연 행이다.
function openedInTime(): PurchaseTimes {
  return row({ paymentConfirmedAt: CONFIRMED, openedAt: after(CONFIRMED, 1) });
}

// 결제를 확인했고 열지 않은 행이다.
function neverOpened(): PurchaseTimes {
  return row({ paymentConfirmedAt: CONFIRMED });
}

function counts(rows: PurchaseTimes[]) {
  const { denominator, unopened } = computeUnopenedRate(rows, M, D);
  return { denominator, unopened };
}

describe("미열람 비율 분모의 배포 시각 경계", () => {
  // 배포 전에 결제한 행은 배포 때 열람 시각이 채워진 기록이라 미열람 비율을 왜곡한다. 정각까지 빼야 한다.
  it("결제 확인이 배포 시각 정각인 행은 분모에 들지 않는다", () => {
    expect(counts([row({ paymentConfirmedAt: D })])).toEqual({ denominator: 0, unopened: 0 });
  });

  it("결제 확인이 배포 시각보다 1밀리초 뒤인 행은 분모와 미열람에 센다", () => {
    expect(counts([row({ paymentConfirmedAt: after(D, 0, 1) })])).toEqual({ denominator: 1, unopened: 1 });
  });

  it("결제 확인 시각이 없는 행은 분모에 들지 않는다", () => {
    expect(counts([row({ paymentConfirmedAt: null })])).toEqual({ denominator: 0, unopened: 0 });
  });
});

describe("미열람 비율 분모의 168시간 경계", () => {
  // 측정 시각까지 168시간이 지났는지 `<` 로 보면 정각에 닿은 행이 빠진다.
  it("결제 확인이 측정 시각의 168시간 앞 정각인 행은 분모에 든다", () => {
    expect(counts([row({ paymentConfirmedAt: after(M, -168) })])).toEqual({ denominator: 1, unopened: 1 });
  });

  it("결제 확인이 측정 시각의 168시간 앞보다 1밀리초 뒤인 행은 분모에 들지 않는다", () => {
    expect(counts([row({ paymentConfirmedAt: after(M, -168, 1) })])).toEqual({ denominator: 0, unopened: 0 });
  });
});

describe("미열람 판정의 168시간 경계", () => {
  // 168시간 정각에 열었으면 기간 안에 연 것이다. `>=` 로 비교하면 이 행이 미열람이 된다.
  it("결제 확인 뒤 정확히 168시간에 연 행은 미열람이 아니다", () => {
    const confirmedAt = after(M, -200);
    expect(counts([row({ paymentConfirmedAt: confirmedAt, openedAt: after(confirmedAt, 168) })])).toEqual({
      denominator: 1,
      unopened: 0,
    });
  });

  it("결제 확인 뒤 168시간 1밀리초에 연 행은 미열람이다", () => {
    const confirmedAt = after(M, -200);
    expect(counts([row({ paymentConfirmedAt: confirmedAt, openedAt: after(confirmedAt, 168, 1) })])).toEqual({
      denominator: 1,
      unopened: 1,
    });
  });

  // 환불이 미열람 판정에 끼면 열지 않고 환불한 결제가 분자에서 빠져 비율이 낮아진다.
  it("열지 않고 환불된 행도 미열람에 센다", () => {
    expect(counts([row({ paymentConfirmedAt: CONFIRMED, refundedAt: after(CONFIRMED, 1) })])).toEqual({
      denominator: 1,
      unopened: 1,
    });
  });
});

describe("미열람 비율의 판정과 반올림", () => {
  it("분모가 20이면 판정한다", () => {
    const result = computeUnopenedRate(Array.from({ length: 20 }, openedInTime), M, D);
    expect(result.verdict).toBe("judged");
  });

  it("분모가 19이면 판정하지 않는다", () => {
    const result = computeUnopenedRate(Array.from({ length: 19 }, openedInTime), M, D);
    expect(result.verdict).toBe("not_judged");
  });

  // 3/19 는 15.789... 라 소수 둘째 자리에서 올려야 15.79 다. 버리면 15.78, 퍼센트로 바꾸기 전에 반올림하면 16 이다.
  it("분모 19에 미열람 3이면 비율이 15.79 다", () => {
    const rows = [...Array.from({ length: 3 }, neverOpened), ...Array.from({ length: 16 }, openedInTime)];
    expect(computeUnopenedRate(rows, M, D).ratePercent).toBe(15.79);
  });

  // 0 으로 나누면 NaN 이 나온다. 출력에서 `계산 불가` 로 쓰려면 비율이 NaN 이 아니라 null 이어야 한다.
  it("분모가 0이면 비율은 null 이고 판정하지 않는다", () => {
    const result = computeUnopenedRate([], M, D);
    expect(result.ratePercent).toBeNull();
    expect(result.verdict).toBe("not_judged");
  });
});

describe("열람 뒤 환불 대조의 열람 시각 경계", () => {
  // 같은 순간이면 환불이 열람보다 늦지 않다. `>=` 로 비교하면 이 행이 열람 뒤 환불이 된다.
  it("환불 시각이 열람 시각과 같은 순간인 행은 열람 뒤 환불로 세지 않는다", () => {
    const openedAt = after(CONFIRMED, 1);
    const rows = [row({ paymentConfirmedAt: CONFIRMED, openedAt, refundedAt: openedAt })];
    expect(countRefundedAfterOpen(rows, D).refundedAfterOpen).toBe(0);
  });

  it("환불 시각이 열람 시각보다 1밀리초 뒤인 행은 열람 뒤 환불로 센다", () => {
    const openedAt = after(CONFIRMED, 1);
    const rows = [row({ paymentConfirmedAt: CONFIRMED, openedAt, refundedAt: after(openedAt, 0, 1) })];
    expect(countRefundedAfterOpen(rows, D).refundedAfterOpen).toBe(1);
  });
});

describe("열람 뒤 환불 대조의 배포 시각 경계", () => {
  it("결제 확인이 배포 시각 정각인 행은 열람 뒤 환불이어도 세지 않는다", () => {
    const rows = [row({ paymentConfirmedAt: D, openedAt: after(D, 1), refundedAt: after(D, 2) })];
    expect(countRefundedAfterOpen(rows, D).refundedAfterOpen).toBe(0);
  });

  it("결제 확인이 배포 시각보다 1밀리초 뒤인 행은 열람 뒤 환불로 센다", () => {
    const rows = [row({ paymentConfirmedAt: after(D, 0, 1), openedAt: after(D, 1), refundedAt: after(D, 2) })];
    expect(countRefundedAfterOpen(rows, D).refundedAfterOpen).toBe(1);
  });
});

describe("환불 처리 중 표시만 있는 행의 셈", () => {
  // 처리 중 표시는 환불이 끝나지 않고 멈춘 행을 찾으려는 값이라 배포 앞에 결제한 행도 센다.
  it("처리 중 표시만 있고 환불 시각이 없는 행은 배포 시각 앞에 결제했어도 센다", () => {
    const rows = [row({ paymentConfirmedAt: after(D, -48), refundClaimedAt: after(D, 1) })];
    expect(countRefundedAfterOpen(rows, D).claimedWithoutRefund).toBe(1);
  });

  it("처리 중 표시와 환불 시각이 모두 있는 행은 세지 않는다", () => {
    const rows = [row({ paymentConfirmedAt: CONFIRMED, refundClaimedAt: after(CONFIRMED, 1), refundedAt: after(CONFIRMED, 2) })];
    expect(countRefundedAfterOpen(rows, D).claimedWithoutRefund).toBe(0);
  });
});
