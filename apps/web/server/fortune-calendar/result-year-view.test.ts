import { beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { FortunePerson } from "./person-source";
import { getResultYearView } from "./result-year-view";
import { yearFortune } from "./year-content";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const source = vi.hoisted(() => ({ pair: vi.fn(), person: vi.fn(), subAxes: vi.fn() }));
vi.mock("./person-source", () => ({ getPersonSource: () => source }));

const marker = vi.hoisted(() => ({ parse: vi.fn() }));
vi.mock("./products", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./products")>()),
  parsePaidMarker: marker.parse,
}));

const PERSON: FortunePerson = { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 };

// 2026-10-14 12:00 KST. 올해는 2026 이다.
const NOW = new Date("2026-10-14T03:00:00Z");
const PAID_AT = new Date("2026-10-01T00:00:00Z");
const OPENED_AT = new Date("2026-10-14T03:00:00Z");

let seq = 0;

function record(periodKey: string, over: Partial<PurchaseRecord> = {}): PurchaseRecord {
  seq += 1;
  return {
    id: `p-${seq}`,
    product: "year-deep",
    subjectId: "r-1",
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
  source.person.mockReset();
  source.person.mockResolvedValue(PERSON);
  marker.parse.mockReset();
  marker.parse.mockReturnValue(null);
});

describe("결과 페이지 올해 값", () => {
  it("결과가 없으면 null 이고 구매 저장소를 읽지 않는다", async () => {
    source.person.mockResolvedValue(null);
    const store = createMemoryPurchaseStore([]);
    const find = vi.spyOn(store, "findPeriodPurchase");

    expect(await getResultYearView("r-1", NOW, undefined, { store })).toBeNull();
    expect(find).not.toHaveBeenCalled();
  });

  it("구매가 없으면 올해 문장과 기간 값이 나오고 올해 자리는 구매 없음이다", async () => {
    const view = await getResultYearView("r-1", NOW, undefined, { store: createMemoryPurchaseStore([]) });

    expect(view).toMatchObject({
      year: 2026,
      fortune: yearFortune(PERSON, 2026),
      nextChangeYear: 2027,
      pastYears: [],
      selected: null,
      paid: null,
    });
    expect(view?.current).toMatchObject({ kind: "not_bought", periodKey: "2026" });
  });

  it("12월 31일 23시 59분 59초 KST 는 아직 올해이고 1월 1일 0시 KST 에 해가 바뀐다", async () => {
    const store = createMemoryPurchaseStore([]);

    const before = await getResultYearView("r-1", new Date("2026-12-31T14:59:59Z"), undefined, { store });
    const after = await getResultYearView("r-1", new Date("2026-12-31T15:00:00Z"), undefined, { store });

    expect([before?.year, before?.nextChangeYear, before?.current.periodKey]).toEqual([2026, 2027, "2026"]);
    expect([after?.year, after?.nextChangeYear, after?.current.periodKey]).toEqual([2027, 2028, "2027"]);
  });

  it("2026년에 산 구매는 해가 바뀌기 전에는 지난해 목록에 없고 바뀐 뒤에는 있다", async () => {
    const store = createMemoryPurchaseStore([record("2026", { openedAt: OPENED_AT })]);

    const before = await getResultYearView("r-1", new Date("2026-12-31T14:59:59Z"), undefined, { store });
    const after = await getResultYearView("r-1", new Date("2026-12-31T15:00:00Z"), undefined, { store });

    expect(before?.pastYears).toEqual([]);
    expect(after?.pastYears).toEqual([2026]);
  });
});

describe("고른 지난해", () => {
  const store = () => createMemoryPurchaseStore([record("2025", { openedAt: OPENED_AT }), record("2026", { openedAt: OPENED_AT })]);

  it("산 지난해를 고르면 그해의 자리가 selected 에 담긴다", async () => {
    const view = await getResultYearView("r-1", NOW, { year: "2025" }, { store: store() });

    expect(view?.pastYears).toEqual([2025]);
    expect(view?.selected).toMatchObject({ kind: "opened", periodKey: "2025" });
  });

  it("산 적 없는 지난해를 고르면 selected 가 null 이다", async () => {
    const view = await getResultYearView("r-1", NOW, { year: "2024" }, { store: store() });

    expect(view?.selected).toBeNull();
  });

  it("올해를 고르면 목록에 없으므로 selected 가 null 이다", async () => {
    const view = await getResultYearView("r-1", NOW, { year: "2026" }, { store: store() });

    expect(view?.selected).toBeNull();
  });

  it("네 자리 숫자가 아닌 값을 고르면 selected 가 null 이다", async () => {
    const view = await getResultYearView("r-1", NOW, { year: "25" }, { store: store() });

    expect(view?.selected).toBeNull();
  });
});

describe("결제 복귀 표지", () => {
  const openedThisYear = () => createMemoryPurchaseStore([record("2026", { openedAt: OPENED_AT })]);

  it("표지가 가리키는 올해 자리가 열렸으면 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2026 });

    const view = await getResultYearView("r-1", NOW, { paid: "x" }, { store: openedThisYear() });

    expect(view?.paid).toEqual({ kind: "year", year: 2026 });
  });

  it("표지가 가리키는 올해 자리가 열기 전이어도 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2026 });
    const store = createMemoryPurchaseStore([record("2026")]);

    const view = await getResultYearView("r-1", NOW, { paid: "x" }, { store });

    expect(view?.current.kind).toBe("pre_open");
    expect(view?.paid).toEqual({ kind: "year", year: 2026 });
  });

  it("표지가 가리키는 해가 구매 없음이면 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2026 });

    const view = await getResultYearView("r-1", NOW, { paid: "x" }, { store: createMemoryPurchaseStore([]) });

    expect(view?.paid).toBeNull();
  });

  it("표지가 가리키는 해가 current 도 selected 도 아니면 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2025 });

    const view = await getResultYearView("r-1", NOW, { paid: "x" }, { store: openedThisYear() });

    expect(view?.paid).toBeNull();
  });

  it("표지가 가리키는 지난해를 골랐고 그 자리가 열렸으면 paid 에 표지가 담긴다", async () => {
    marker.parse.mockReturnValue({ kind: "year", year: 2025 });
    const store = createMemoryPurchaseStore([record("2025", { openedAt: OPENED_AT })]);

    const view = await getResultYearView("r-1", NOW, { year: "2025", paid: "x" }, { store });

    expect(view?.paid).toEqual({ kind: "year", year: 2025 });
  });

  it("주 표지는 연 구매가 열려 있어도 paid 가 null 이다", async () => {
    marker.parse.mockReturnValue({ kind: "week", week: "2026-10-12" });

    const view = await getResultYearView("r-1", NOW, { paid: "x" }, { store: openedThisYear() });

    expect(view?.paid).toBeNull();
  });
});
