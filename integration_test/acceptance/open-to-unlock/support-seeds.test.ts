// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 기준 시각(times.ts)·구매 시드(purchase-rows.ts)·결제 취소와 접근 스텁(stubs.ts)이
 * 약속한 값을 내는지 확인하는 파일이다.
 * 시각은 UTC `Z` 꼴 문자열로 견준다. 기대값은 지원 모듈의 상수를 쓰지 않고 글자 그대로 적었다.
 * 환산 계수가 틀렸을 때 기대값이 같이 움직여 통과하는 일을 막으려는 것이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { PurchaseTimes } from "@/server/purchases/purchase-store";

import {
  backfilledRow,
  makePurchaseRecord,
  openedPurchase,
  preOpenPurchase,
  refundClaimedPurchase,
  refundedPurchase,
  rowsAroundDeploy,
  unconfirmedPurchase,
} from "./support/purchase-rows";
import { allowAllAccess, countingCanceller, denyAllAccess } from "./support/stubs";
import { C, plus } from "./support/times";

// vi.mock 의 factory 는 import 보다 먼저 올라가서 factory 가 쓰는 시험용 저장소를 vi.hoisted 로 만든다.
const fakePurchaseStore = vi.hoisted(() => ({
  findBySubject: vi.fn(),
  findById: vi.fn(),
  markOpened: vi.fn(),
  claimRefund: vi.fn(),
  completeRefund: vi.fn(),
  releaseRefundClaim: vi.fn(),
  backfillOpenedAt: vi.fn(),
  listPurchaseTimes: vi.fn(),
}));

vi.mock("@/server/open-step/report-access", async () => {
  const { allowAllAccess, reportAccessModule } = await import("./support/stubs");
  return reportAccessModule(allowAllAccess);
});
vi.mock("@/server/purchases/purchase-store", async () => {
  const { purchaseStoreModule } = await import("./support/stubs");
  return purchaseStoreModule(fakePurchaseStore);
});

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

describe("env: PurchaseTimes 시드", () => {
  const D = new Date("2026-11-01T10:00:00+09:00");
  const columnsOf = (row: PurchaseTimes) => ({
    product: row.product,
    confirmed: iso(row.paymentConfirmedAt),
    opened: iso(row.openedAt),
    refunded: iso(row.refundedAt),
    claimed: iso(row.refundClaimedAt),
  });

  it("env: rowsAroundDeploy 의 채움 행 둘은 결제 확인이 배포 시각보다 3일·10일 앞서고 열람 시각이 배포 시각이다", () => {
    const rows = rowsAroundDeploy(D);

    expect({ within: columnsOf(rows.backfilledWithin168h), after: columnsOf(rows.backfilledAfter168h) }).toEqual({
      within: {
        product: "luck-deep",
        confirmed: "2026-10-29T01:00:00.000Z",
        opened: "2026-11-01T01:00:00.000Z",
        refunded: null,
        claimed: null,
      },
      after: {
        product: "luck-deep",
        confirmed: "2026-10-22T01:00:00.000Z",
        opened: "2026-11-01T01:00:00.000Z",
        refunded: null,
        claimed: null,
      },
    });
  });

  it("env: rowsAroundDeploy 의 경계 행 둘은 결제 확인이 정확히 배포 시각이거나 1밀리초 뒤이고 아직 열지 않았다", () => {
    const rows = rowsAroundDeploy(D);

    expect({ atDeploy: columnsOf(rows.confirmedAtDeploy), justAfter: columnsOf(rows.confirmedJustAfterDeploy) }).toEqual({
      atDeploy: { product: "luck-deep", confirmed: "2026-11-01T01:00:00.000Z", opened: null, refunded: null, claimed: null },
      justAfter: { product: "luck-deep", confirmed: "2026-11-01T01:00:00.001Z", opened: null, refunded: null, claimed: null },
    });
  });

  it("env: backfilledRow 에 상품·열람 시각·환불 시각을 직접 주면 기본 채움 값 대신 준 값이 행에 들어간다", () => {
    const row = backfilledRow(D, 3, { product: "match-deep", openedAt: null, refundedAt: new Date("2026-11-01T02:00:00.000Z") });

    expect(columnsOf(row)).toEqual({
      product: "match-deep",
      confirmed: "2026-10-29T01:00:00.000Z",
      opened: null,
      refunded: "2026-11-01T02:00:00.000Z",
      claimed: null,
    });
  });
});

describe("env: 결제 취소와 접근 스텁", () => {
  it("env: countingCanceller 는 cancel 에 넘긴 결제 키·금액·사유를 부른 순서대로 calls 에 남긴다", async () => {
    const { canceller, calls } = countingCanceller();

    await canceller.cancel({ paymentKey: "pay-1", amount: 9900, reason: "첫째" });
    await canceller.cancel({ paymentKey: "pay-2", amount: 4900, reason: "둘째" });

    expect(calls).toEqual([
      { paymentKey: "pay-1", amount: 9900, reason: "첫째" },
      { paymentKey: "pay-2", amount: 4900, reason: "둘째" },
    ]);
  });

  it("env: countingCanceller 는 결과를 안 주면 성공을 돌려주고 결과를 주면 그 결과를 돌려준다", async () => {
    const input = { paymentKey: "pay-1", amount: 9900, reason: "사유" };

    const byDefault = await countingCanceller().canceller.cancel(input);
    const given = await countingCanceller({ ok: false, message: "거절됨" }).canceller.cancel(input);

    expect([byDefault, given]).toEqual([{ ok: true }, { ok: false, message: "거절됨" }]);
  });

  it("env: allowAllAccess 는 어떤 요청에도 볼 수 있다고 답하고 denyAllAccess 는 볼 수 없다고 답한다", async () => {
    const request = new Request("http://localhost/");

    const allowed = await allowAllAccess.canView("luck-deep", "luck-subject-a", request);
    const denied = await denyAllAccess.canView("match-deep", "match-subject-a", request);

    expect([allowed, denied]).toEqual([true, false]);
  });
});

describe("env: 모듈 대체값", () => {
  it("env: reportAccessModule 로 report-access 를 대체하면 getReportAccess() 는 넘긴 접근 객체를 그대로 돌려준다", async () => {
    const { getReportAccess } = await import("@/server/open-step/report-access");

    expect(getReportAccess()).toBe(allowAllAccess);
  });

  it("env: purchaseStoreModule 로 purchase-store 를 대체하면 getPurchaseStore() 는 넘긴 저장소를 그대로 돌려준다", async () => {
    const { getPurchaseStore } = await import("@/server/purchases/purchase-store");

    expect(getPurchaseStore()).toBe(fakePurchaseStore);
  });
});
