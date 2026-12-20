import { beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { FortunePair } from "./person-source";
import { getMatchWeekView } from "./match-week-view";
import { computeWeeklyBasis } from "./weekly-basis";
import { weeklyLine } from "./weekly-content";
import { yearMatchLine } from "./year-content";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const source = vi.hoisted(() => ({ pair: vi.fn(), person: vi.fn(), subAxes: vi.fn() }));
vi.mock("./person-source", () => ({ getPersonSource: () => source }));

const marker = vi.hoisted(() => ({ parse: vi.fn() }));
vi.mock("./products", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./products")>()),
  parsePaidMarker: marker.parse,
}));

/** 인수 테스트 픽스처 PAIR_X 와 같은 두 사람이다. */
const PAIR: FortunePair = {
  a: { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 },
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 },
};

// 2026-10-14 12:00 KST 수요일. 이 주의 기간 키는 2026-10-12 다.
const NOW = new Date("2026-10-14T03:00:00Z");
const THIS_WEEK = "2026-10-12";
const PAST_WEEK = "2026-10-05";
const PAID_AT = new Date("2026-10-01T00:00:00Z");
const OPENED_AT = new Date("2026-10-14T03:00:00Z");

let seq = 0;

function record(periodKey: string, over: Partial<PurchaseRecord> = {}): PurchaseRecord {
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
    periodKey,
    ...over,
  };
}

beforeEach(() => {
  source.pair.mockReset();
  source.pair.mockResolvedValue(PAIR);
  marker.parse.mockReset();
  marker.parse.mockReturnValue(null);
});

describe("궁합 페이지 이번 주 값", () => {
  it("궁합이 없으면 null 이고 구매 저장소를 읽지 않는다", async () => {
    source.pair.mockResolvedValue(null);
    const store = createMemoryPurchaseStore([]);
    const find = vi.spyOn(store, "findPeriodPurchase");

    expect(await getMatchWeekView("m-1", NOW, undefined, { store })).toBeNull();
    expect(find).not.toHaveBeenCalled();
  });

  it("구매가 없으면 이번 주 한 줄과 기간 값이 나오고 이번 주 자리는 구매 없음이다", async () => {
    const view = await getMatchWeekView("m-1", NOW, undefined, { store: createMemoryPurchaseStore([]) });

    expect(view).toMatchObject({
      week: THIS_WEEK,
      weekRange: "10월 12일(월) ~ 10월 18일(일)",
      line: weeklyLine(computeWeeklyBasis(PAIR, THIS_WEEK)),
      nextChange: "2026-10-19",
      yearMatch: { year: 2026, line: yearMatchLine(PAIR, 2026) },
      pastWeeks: [],
      selected: null,
      paid: null,
    });
    expect(view?.current.kind).toBe("not_bought");
  });

  it("일요일 23시 59분 59초 KST 는 아직 이번 주이고 월요일 0시 KST 에 다음 주로 바뀐다", async () => {
    const store = createMemoryPurchaseStore([]);

    const sunday = await getMatchWeekView("m-1", new Date("2026-10-18T14:59:59Z"), undefined, { store });
    const monday = await getMatchWeekView("m-1", new Date("2026-10-18T15:00:00Z"), undefined, { store });

    expect([sunday?.week, sunday?.nextChange]).toEqual(["2026-10-12", "2026-10-19"]);
    expect([monday?.week, monday?.nextChange]).toEqual(["2026-10-19", "2026-10-26"]);
  });

  it("해가 바뀌는 주에는 궁합 올해 문장이 기준 시각의 해를 따른다", async () => {
    const store = createMemoryPurchaseStore([]);

    const before = await getMatchWeekView("m-1", new Date("2026-12-31T14:59:59Z"), undefined, { store });
    const after = await getMatchWeekView("m-1", new Date("2026-12-31T15:00:00Z"), undefined, { store });

    expect(before?.yearMatch).toEqual({ year: 2026, line: yearMatchLine(PAIR, 2026) });
    expect(after?.yearMatch).toEqual({ year: 2027, line: yearMatchLine(PAIR, 2027) });
  });
});

describe("고른 지난 주", () => {
  const store = () => createMemoryPurchaseStore([record(PAST_WEEK, { openedAt: OPENED_AT }), record(THIS_WEEK, { openedAt: OPENED_AT })]);

  it("산 지난 주를 고르면 그 주의 자리가 selected 에 담긴다", async () => {
    const view = await getMatchWeekView("m-1", NOW, { week: PAST_WEEK }, { store: store() });

    expect(view?.pastWeeks).toEqual([PAST_WEEK]);
    expect(view?.selected).toMatchObject({ kind: "opened", periodKey: PAST_WEEK });
  });

  it("산 적 없는 지난 주를 고르면 selected 가 null 이다", async () => {
    const view = await getMatchWeekView("m-1", NOW, { week: "2026-09-28" }, { store: store() });

    expect(view?.selected).toBeNull();
  });

  it("이번 주를 고르면 목록에 없으므로 selected 가 null 이다", async () => {
    const view = await getMatchWeekView("m-1", NOW, { week: THIS_WEEK }, { store: store() });

    expect(view?.selected).toBeNull();
  });

  it("월요일이 아닌 날짜를 고르면 selected 가 null 이다", async () => {
    const view = await getMatchWeekView("m-1", NOW, { week: "2026-10-06" }, { store: store() });

    expect(view?.selected).toBeNull();
  });
});

describe("결제 복귀 표지", () => {
  const openedThisWeek = () => createMemoryPurchaseStore([record(THIS_WEEK, { openedAt: OPENED_AT })]);

  it("표지가 가리키는 이번 주 자리가 열렸으면 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: THIS_WEEK });

    const view = await getMatchWeekView("m-1", NOW, { paid: "x" }, { store: openedThisWeek() });

    expect(view?.paid).toEqual({ kind: "week", week: THIS_WEEK });
  });

  it("표지가 가리키는 이번 주 자리가 열기 전이어도 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: THIS_WEEK });
    const store = createMemoryPurchaseStore([record(THIS_WEEK)]);

    const view = await getMatchWeekView("m-1", NOW, { paid: "x" }, { store });

    expect(view?.current.kind).toBe("pre_open");
    expect(view?.paid).toEqual({ kind: "week", week: THIS_WEEK });
  });

  it("표지가 가리키는 주가 구매 없음이면 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: THIS_WEEK });

    const view = await getMatchWeekView("m-1", NOW, { paid: "x" }, { store: createMemoryPurchaseStore([]) });

    expect(view?.paid).toBeNull();
  });

  it("표지가 가리키는 주가 current 도 selected 도 아니면 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: PAST_WEEK });

    const view = await getMatchWeekView("m-1", NOW, { paid: "x" }, { store: openedThisWeek() });

    expect(view?.paid).toBeNull();
  });

  it("표지가 가리키는 지난 주를 골랐고 그 자리가 열렸으면 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: PAST_WEEK });
    const store = createMemoryPurchaseStore([record(PAST_WEEK, { openedAt: OPENED_AT })]);

    const view = await getMatchWeekView("m-1", NOW, { week: PAST_WEEK, paid: "x" }, { store });

    expect(view?.paid).toEqual({ kind: "week", week: PAST_WEEK });
  });

  it("연 표지는 주 구매가 열려 있어도 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2026 });

    const view = await getMatchWeekView("m-1", NOW, { paid: "x" }, { store: openedThisWeek() });

    expect(view?.paid).toBeNull();
  });
});
