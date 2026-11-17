// @vitest-environment node
import { products } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { MatchPaidItems, ReportSection } from "@/server/open-step/report-content";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { monetizationConfig } from "../mode";
import { loadAdOpenedDetail, loadMonetizationSlot } from "../page-state";
import { createMemoryAdUnlockStore } from "../memory-store";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const mocks = vi.hoisted(() => ({
  readRequestCookieHeader: vi.fn(),
  loadReportSections: vi.fn(),
  loadMatchPaidItems: vi.fn(),
}));

vi.mock("@/server/result-view/request-cookie", () => ({ readRequestCookieHeader: mocks.readRequestCookieHeader }));
vi.mock("@/server/open-step/report-content", () => ({
  loadReportSections: mocks.loadReportSections,
  loadMatchPaidItems: mocks.loadMatchPaidItems,
}));

const NOW = new Date("2026-12-01T03:00:00.000Z");
const DAY_MS = 86_400_000;
const SUBJECT_ID = "abcd1234";
const TOKEN = "a".repeat(32);
const COOKIE = `ad_unlock_token=${TOKEN}`;

const PAY = monetizationConfig({});
const AD = monetizationConfig({ MONETIZATION_MODE: "ad", AD_REWARDED_UNIT_PATH: "/1234567/crossfate_test_rewarded" });
const UNIT_PATH = "/1234567/crossfate_test_rewarded";

const purchaseOf = (overrides: Partial<PurchaseRecord> = {}): PurchaseRecord => ({
  id: "purchase-1",
  product: "luck-deep",
  subjectId: SUBJECT_ID,
  amount: 1000,
  paymentKey: "payment-1",
  paymentConfirmedAt: NOW,
  openedAt: null,
  refundedAt: null,
  refundInquiryAt: null,
  refundClaimedAt: null,
  currency: "KRW",
  payChannel: "domestic",
  settleFailure: null,
  settleCheckedAt: null,
  ...overrides,
});

async function storeWithUnlock() {
  const store = createMemoryAdUnlockStore();
  await store.createRequest({
    requestId: "b".repeat(32),
    token: TOKEN,
    product: "luck-deep",
    subjectId: SUBJECT_ID,
    locale: "ko",
    createdAt: NOW,
  });
  await store.grant({ requestId: "b".repeat(32), transactionId: "tx-1", grantId: "grant-1", now: NOW });
  return store;
}

beforeEach(() => {
  mocks.readRequestCookieHeader.mockReset();
  mocks.loadReportSections.mockReset();
  mocks.loadMatchPaidItems.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("loadMonetizationSlot", () => {
  it("결제 모드이고 쿠키가 없으면 그대로이고 열기 저장소와 구매 저장소를 부르지 않는다", async () => {
    const store = createMemoryAdUnlockStore();
    const purchases = createMemoryPurchaseStore([]);
    const findActiveUnlock = vi.spyOn(store, "findActiveUnlock");
    const findBySubject = vi.spyOn(purchases, "findBySubject");

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store,
      purchases,
      clock: { now: () => NOW },
      config: PAY,
      cookieHeader: null,
    });

    expect(slot).toEqual({ kind: "unchanged" });
    expect(findActiveUnlock).not.toHaveBeenCalled();
    expect(findBySubject).not.toHaveBeenCalled();
  });

  it("쿠키 값이 32자 소문자 16진수가 아니면 쿠키가 없는 것과 같아 결제 모드는 저장소를 부르지 않는다", async () => {
    const store = createMemoryAdUnlockStore();
    const purchases = createMemoryPurchaseStore([]);
    const findActiveUnlock = vi.spyOn(store, "findActiveUnlock");
    const findBySubject = vi.spyOn(purchases, "findBySubject");

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store,
      purchases,
      clock: { now: () => NOW },
      config: PAY,
      cookieHeader: "ad_unlock_token=NOT-A-TOKEN",
    });

    expect(slot).toEqual({ kind: "unchanged" });
    expect(findActiveUnlock).not.toHaveBeenCalled();
    expect(findBySubject).not.toHaveBeenCalled();
  });

  it("광고 모드이고 열기 기록이 없으면 단위 경로를 실은 광고 열기 제안이 나온다", async () => {
    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store: createMemoryAdUnlockStore(),
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => NOW },
      config: AD,
      cookieHeader: COOKIE,
    });

    expect(slot).toEqual({ kind: "ad_offer", unitPath: UNIT_PATH });
  });

  it("결제 모드로 되돌린 뒤에도 유효한 열기 기록이 있으면 열림이고 만료 시각이 30일 뒤다", async () => {
    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store: await storeWithUnlock(),
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => new Date(NOW.getTime() + DAY_MS) },
      config: PAY,
      cookieHeader: COOKIE,
    });

    expect(slot).toEqual({ kind: "ad_unlocked", expiresAt: new Date(NOW.getTime() + 30 * DAY_MS) });
  });

  it("확정 구매가 있으면 열기 기록이 있어도 그대로이고 열기 저장소를 부르지 않는다", async () => {
    const store = await storeWithUnlock();
    const findActiveUnlock = vi.spyOn(store, "findActiveUnlock");

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store,
      purchases: createMemoryPurchaseStore([purchaseOf()]),
      clock: { now: () => NOW },
      config: AD,
      cookieHeader: COOKIE,
    });

    expect(slot).toEqual({ kind: "unchanged" });
    expect(findActiveUnlock).not.toHaveBeenCalled();
  });

  it("광고 모드에서 열기 기록 읽기가 던지면 기록이 없는 것으로 보고 광고 열기 제안과 로그 한 줄을 낸다", async () => {
    const store = createMemoryAdUnlockStore();
    store.failNext("findActiveUnlock");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store,
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => NOW },
      config: AD,
      cookieHeader: COOKIE,
    });

    expect(slot).toEqual({ kind: "ad_offer", unitPath: UNIT_PATH });
    expect(logged).toHaveBeenCalledTimes(1);
  });

  it("결제 모드에서 열기 기록 읽기가 던지면 그대로이고 로그 한 줄을 낸다", async () => {
    const store = createMemoryAdUnlockStore();
    store.failNext("findActiveUnlock");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store,
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => NOW },
      config: PAY,
      cookieHeader: COOKIE,
    });

    expect(slot).toEqual({ kind: "unchanged" });
    expect(logged).toHaveBeenCalledTimes(1);
  });

  it("쿠키 머리를 넘기지 않으면 요청 쿠키 읽기가 낸 값으로 열기 기록을 찾는다", async () => {
    mocks.readRequestCookieHeader.mockResolvedValue(COOKIE);

    const slot = await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store: await storeWithUnlock(),
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => NOW },
      config: PAY,
    });

    expect(slot.kind).toBe("ad_unlocked");
  });

  it("쿠키 머리로 null 을 넘기면 요청 쿠키를 읽지 않는다", async () => {
    mocks.readRequestCookieHeader.mockResolvedValue(COOKIE);

    await loadMonetizationSlot("luck-deep", SUBJECT_ID, {
      store: createMemoryAdUnlockStore(),
      purchases: createMemoryPurchaseStore([]),
      clock: { now: () => NOW },
      config: PAY,
      cookieHeader: null,
    });

    expect(mocks.readRequestCookieHeader).not.toHaveBeenCalled();
  });
});

describe("loadAdOpenedDetail", () => {
  const SECTIONS: ReportSection[] = [{ title: "구획 제목", body: "구획 본문" }];
  const ITEMS = { sentinel: "paid-items" } as unknown as MatchPaidItems;
  const EXPIRES_AT = new Date("2026-12-31T03:00:00.000Z");

  it("luck-deep 은 유료 항목이 null 이고 궁합 유료 항목을 읽지 않는다", async () => {
    mocks.loadReportSections.mockResolvedValue(SECTIONS);

    const view = await loadAdOpenedDetail("luck-deep", SUBJECT_ID, "ko", EXPIRES_AT);

    expect(view.paidItems).toBeNull();
    expect(view.sections).toEqual(SECTIONS);
    expect(mocks.loadMatchPaidItems).not.toHaveBeenCalled();
    expect(mocks.loadReportSections).toHaveBeenCalledWith("luck-deep", SUBJECT_ID, "ko");
  });

  it("match-deep 은 그 언어의 구획과 유료 항목을 함께 싣는다", async () => {
    mocks.loadReportSections.mockResolvedValue(SECTIONS);
    mocks.loadMatchPaidItems.mockResolvedValue(ITEMS);

    const view = await loadAdOpenedDetail("match-deep", SUBJECT_ID, "en", EXPIRES_AT);

    expect(view.paidItems).toBe(ITEMS);
    expect(view.sections).toEqual(SECTIONS);
    expect(mocks.loadReportSections).toHaveBeenCalledWith("match-deep", SUBJECT_ID, "en");
    expect(mocks.loadMatchPaidItems).toHaveBeenCalledWith(SUBJECT_ID, "en");
  });

  it("제목은 그 언어의 상품 이름이고 받은 만료 시각을 그대로 돌려준다", async () => {
    mocks.loadReportSections.mockResolvedValue(SECTIONS);
    mocks.loadMatchPaidItems.mockResolvedValue(ITEMS);

    const view = await loadAdOpenedDetail("match-deep", SUBJECT_ID, "en", EXPIRES_AT);

    expect(view.title).toBe(products("en")["match-deep"].name);
    expect(view.expiresAt).toBe(EXPIRES_AT);
  });

  it("돌려주는 객체에 결과 ID·토큰 칸이 없고 다섯 칸뿐이다", async () => {
    mocks.loadReportSections.mockResolvedValue(SECTIONS);

    const view = await loadAdOpenedDetail("luck-deep", SUBJECT_ID, "ko", EXPIRES_AT);

    expect(Object.keys(view).sort()).toEqual(["expiresAt", "paidItems", "product", "sections", "title"]);
  });
});
