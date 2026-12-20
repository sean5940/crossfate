import { beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { PeriodDeepBody } from "./deep-content";
import { getPeriodDeepView, listBoughtPastPeriods } from "./period-deep-view";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loader = vi.hoisted(() => ({ loadPeriodDeepBody: vi.fn() }));
vi.mock("./deep-content", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./deep-content")>()),
  loadPeriodDeepBody: loader.loadPeriodDeepBody,
}));

const PAID_AT = new Date("2026-10-01T00:00:00Z");
const OPENED_AT = new Date("2026-10-14T03:00:00Z");
// 2026-10-14 12:00 KST 수요일. 이 주의 기간 키는 2026-10-12 다.
const NOW = new Date("2026-10-14T03:00:00Z");

const WEEK_INPUT = { product: "week-deep", subjectId: "m-1", periodKey: "2026-10-12" } as const;

const SECRET_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: {
    reading: "대역본문조각-읽기",
    dateCourse: { timeSlot: "토요일 오후", placeKind: "대역본문조각-장소", activity: "산책", text: "대역본문조각-코스" },
    lotto: [],
  },
};

const OTHER_BODY: PeriodDeepBody = {
  product: "week-deep",
  sections: { reading: "다른 사전에서 나온 읽기", dateCourse: SECRET_BODY.sections.dateCourse, lotto: [] },
};

let seq = 0;

function record(over: Partial<PurchaseRecord> & { periodKey: string }): PurchaseRecord {
  seq += 1;
  return {
    id: `p-${seq}`,
    product: "week-deep",
    subjectId: "m-1",
    viewerResultId: null,
    amount: 1000,
    paymentKey: "pay",
    paymentConfirmedAt: PAID_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...over,
  };
}

beforeEach(() => {
  loader.loadPeriodDeepBody.mockReset();
  loader.loadPeriodDeepBody.mockResolvedValue(SECRET_BODY);
});

describe("이번 주·올해 상세 자리 판정", () => {
  it("구매가 없으면 구매 없음이고 담긴 것 목록만 있고 본문 함수를 읽지 않는다", async () => {
    const store = createMemoryPurchaseStore([]);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "not_bought", ...WEEK_INPUT, contents: ["상세 풀이", "데이트 코스", "로또 번호 5게임"] });
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("결제 확인 전 행만 있으면 구매 없음이다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: WEEK_INPUT.periodKey, paymentConfirmedAt: null })]);

    expect((await getPeriodDeepView(WEEK_INPUT, { store })).kind).toBe("not_bought");
  });

  it("환불된 행은 열람 시각이 있어도 구매 없음이고 본문 조각이 한 글자도 없다", async () => {
    const store = createMemoryPurchaseStore([
      record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT, refundedAt: new Date("2026-10-15T00:00:00Z") }),
    ]);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view.kind).toBe("not_bought");
    expect(JSON.stringify(view)).not.toContain("대역본문조각");
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("열기 전 구매는 열기 전이고 목차만 있고 본문 조각이 없다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: WEEK_INPUT.periodKey })]);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "pre_open", ...WEEK_INPUT, toc: ["상세 풀이", "데이트 코스", "로또 번호 5게임"] });
    expect(JSON.stringify(view)).not.toContain("대역본문조각");
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("환불 처리 중인 구매는 열람 시각이 없으면 열기 전이다", async () => {
    const store = createMemoryPurchaseStore([
      record({ periodKey: WEEK_INPUT.periodKey, refundClaimedAt: new Date("2026-10-14T04:00:00Z") }),
    ]);

    expect((await getPeriodDeepView(WEEK_INPUT, { store })).kind).toBe("pre_open");
  });

  it("연 구매에 스냅숏이 없으면 본문을 만들어 스냅숏으로 저장한 뒤 돌려준다", async () => {
    const seed = record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT });
    const store = createMemoryPurchaseStore([seed]);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "opened", ...WEEK_INPUT, body: SECRET_BODY });
    expect(await store.getDeepSnapshot(seed.id)).toBe(JSON.stringify(SECRET_BODY));
  });

  it("스냅숏이 있으면 사전이 다른 본문을 내도 스냅숏을 돌려주고 본문 함수를 읽지 않는다", async () => {
    const seed = record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT });
    const store = createMemoryPurchaseStore([seed]);
    await store.putDeepSnapshot(seed.id, JSON.stringify(SECRET_BODY), OPENED_AT);
    loader.loadPeriodDeepBody.mockResolvedValue(OTHER_BODY);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "opened", ...WEEK_INPUT, body: SECRET_BODY });
    expect(loader.loadPeriodDeepBody).not.toHaveBeenCalled();
  });

  it("스냅숏이 깨진 JSON 이면 본문을 다시 만들어 돌려주고 깨진 스냅숏은 그대로 둔다", async () => {
    const seed = record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT });
    const store = createMemoryPurchaseStore([seed]);
    await store.putDeepSnapshot(seed.id, "{깨짐", OPENED_AT);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "opened", ...WEEK_INPUT, body: SECRET_BODY });
    expect(await store.getDeepSnapshot(seed.id)).toBe("{깨짐");
  });

  it("스냅숏 저장이 실패해도 만든 본문을 돌려준다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT })]);
    store.failNext("putDeepSnapshot");
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const view = await getPeriodDeepView(WEEK_INPUT, { store });

    expect(view).toEqual({ kind: "opened", ...WEEK_INPUT, body: SECRET_BODY });
  });

  it("연 구매인데 본문을 만들 수 없으면 던진다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: WEEK_INPUT.periodKey, openedAt: OPENED_AT })]);
    loader.loadPeriodDeepBody.mockResolvedValue(null);

    await expect(getPeriodDeepView(WEEK_INPUT, { store })).rejects.toThrow("본문을 만들 수 없다");
  });
});

describe("산 지난 기간 목록", () => {
  it("지금 주·결제 확인 전·환불됨은 빼고 환불 처리 중은 넣어 최근 주부터 돌려준다", async () => {
    const store = createMemoryPurchaseStore([
      record({ periodKey: "2026-09-28" }),
      record({ periodKey: "2026-10-12" }),
      record({ periodKey: "2026-09-21", paymentConfirmedAt: null }),
      record({ periodKey: "2026-09-14", refundedAt: new Date("2026-09-20T00:00:00Z") }),
      record({ periodKey: "2026-09-07", refundClaimedAt: new Date("2026-09-09T00:00:00Z") }),
      record({ periodKey: "2026-10-05" }),
    ]);

    const weeks = await listBoughtPastPeriods({ product: "week-deep", subjectId: "m-1", now: NOW }, { store });

    expect(weeks).toEqual(["2026-10-05", "2026-09-28", "2026-09-07"]);
  });

  it("같은 주에 환불된 행과 산 행이 함께 있으면 그 주는 한 번만 나온다", async () => {
    const store = createMemoryPurchaseStore([
      record({ periodKey: "2026-10-05", refundedAt: new Date("2026-10-06T00:00:00Z") }),
      record({ periodKey: "2026-10-05" }),
    ]);

    const weeks = await listBoughtPastPeriods({ product: "week-deep", subjectId: "m-1", now: NOW }, { store });

    expect(weeks).toEqual(["2026-10-05"]);
  });

  it("일요일 23시 59분 59초 KST 에는 그 주가 지금 주라서 목록에 없다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: "2026-10-12" })]);
    const sundayEnd = new Date("2026-10-18T14:59:59Z");

    expect(await listBoughtPastPeriods({ product: "week-deep", subjectId: "m-1", now: sundayEnd }, { store })).toEqual([]);
  });

  it("월요일 0시 KST 가 되면 앞 주가 지난 주로 목록에 들어온다", async () => {
    const store = createMemoryPurchaseStore([record({ periodKey: "2026-10-12" })]);
    const mondayStart = new Date("2026-10-18T15:00:00Z");

    expect(await listBoughtPastPeriods({ product: "week-deep", subjectId: "m-1", now: mondayStart }, { store })).toEqual([
      "2026-10-12",
    ]);
  });

  it("올해 상품은 올해를 빼고 지난해를 최근부터 돌려준다", async () => {
    const yearRow = (periodKey: string) => record({ product: "year-deep", subjectId: "r-1", periodKey });
    const store = createMemoryPurchaseStore([yearRow("2024"), yearRow("2026"), yearRow("2025")]);

    const years = await listBoughtPastPeriods({ product: "year-deep", subjectId: "r-1", now: NOW }, { store });

    expect(years).toEqual(["2025", "2024"]);
  });

  it("KST 로 새해 첫 순간이 되면 앞해가 지난해로 목록에 들어온다", async () => {
    const store = createMemoryPurchaseStore([record({ product: "year-deep", subjectId: "r-1", periodKey: "2026" })]);
    const beforeNewYear = new Date("2026-12-31T14:59:59Z");
    const newYear = new Date("2026-12-31T15:00:00Z");

    expect(await listBoughtPastPeriods({ product: "year-deep", subjectId: "r-1", now: beforeNewYear }, { store })).toEqual([]);
    expect(await listBoughtPastPeriods({ product: "year-deep", subjectId: "r-1", now: newYear }, { store })).toEqual(["2026"]);
  });
});
