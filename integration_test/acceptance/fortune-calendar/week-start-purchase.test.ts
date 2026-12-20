// @vitest-environment node
/**
 * 이번 주 상세 결제 시작이 그 궁합의 이번 주를 대상으로 한 1,000원 단건 요청 하나인지 본다.
 * Key 나 메시지 상수를 쓰지 않고 함수 반환값과 저장소 행 칸만 본다(화면 명세는 UXDR-0006).
 * 판정 차례는 ADR-0006 2절이다. 단계가 닫혀 있으면 대상이 있어도 `not_released` 이고 저장소에 쓰지 않는다.
 * 결제 확인 전 행은 `findById` 로 읽고 `findPeriodPurchase` 는 null 을 낸다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { periodKeyOf, PERIOD_PRODUCT_PRICE } from "@/server/fortune-calendar/products";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { startDeps, valueOrThrown } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { resetFortuneCalendar, usePersons, useReleased } from "./support/module-mocks";
import { settle } from "./support/observe";
import { fixturePairSource, PAIR_X } from "./support/pairs";
import { blockFetch, countingRequester } from "./support/stubs";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
// 궁합 m-fc-x 만 `unlockReport` 의 대상 확인 저장에 넣는다(support/target-seed.ts 머리 주석).
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/target-seed")).unlockTargetsModule({ matches: ["m-fc-x"], results: [] }),
}));

beforeEach(() => {
  usePersons(fixturePairSource());
  useReleased(["week", "year", "group"]);
});

afterEach(() => {
  resetFortuneCalendar();
  vi.unstubAllGlobals();
});

const NOW = kstAt("2026-10-14", "12:00:00");
const START = { product: "week-deep", subjectId: PAIR_X.matchId, locale: "ko" } as const;
const QUERY = { product: "week-deep", subjectId: PAIR_X.matchId } as const;

describe("이번 주 상세 결제 시작", () => {
  it("TC-fortune-calendar-005 이번 주 상세 결제는 그 궁합의 이번 주를 대상으로 한 1,000원 단건 요청 하나다", async () => {
    const external = blockFetch();
    vi.stubGlobal("fetch", external.fn);
    const store = createMemoryPurchaseStore([]);
    const { requester, calls } = countingRequester();

    const started = await settle(() => startPeriodPurchase(START, null, startDeps(store, NOW, requester)));
    const result = valueOrThrown(started);
    expect(result, "시작 결과").toMatchObject({ status: "started", periodKey: "2026-10-12" });
    const purchaseId = typeof result === "object" && "purchaseId" in result ? String(result.purchaseId) : "";

    expect(calls, "단건 결제 요청").toHaveLength(1);
    expect(calls[0]?.amount).toBe(1000);
    expect(calls[0]?.orderId).toBe(purchaseId);
    expect(Object.keys(requester), "결제 요청기의 메서드").toEqual(["requestSinglePayment"]);
    expect(external.urls, "전역 fetch 호출").toEqual([]);

    const rows = await settle(() => store.listPeriodPurchases(QUERY));
    const saved = rows.ok ? rows.value : [];
    expect(saved, "저장된 행").toHaveLength(1);
    expect(saved[0]).toMatchObject({
      product: "week-deep",
      subjectId: PAIR_X.matchId,
      periodKey: "2026-10-12",
      viewerResultId: null,
      amount: 1000,
      paymentConfirmedAt: null,
    });

    const byId = await settle(() => store.findById(purchaseId));
    const found = byId.ok ? byId.value : null;
    expect(found?.id, "findById 로 읽은 행이 저장된 그 행").toBe(saved[0]?.id);
    expect(found, "findById 로 읽은 행").toMatchObject({
      product: "week-deep",
      subjectId: PAIR_X.matchId,
      periodKey: "2026-10-12",
      viewerResultId: null,
      amount: 1000,
    });
    const confirmed = await settle(() => store.findPeriodPurchase({ ...QUERY, periodKey: "2026-10-12" }));
    expect(valueOrThrown(confirmed), "결제 확인 전 행의 findPeriodPurchase").toBeNull();

    expect(PERIOD_PRODUCT_PRICE).toBe(1000);
    expect(periodKeyOf("week-deep", NOW)).toBe("2026-10-12");

    // 단계를 닫은 같은 요청은 새 저장소와 새 요청기로 부른다.
    useReleased(["year", "group"]);
    const closedStore = createMemoryPurchaseStore([]);
    const closed = countingRequester();
    const second = await settle(() => startPeriodPurchase(START, null, startDeps(closedStore, NOW, closed.requester)));
    expect(valueOrThrown(second), "단계를 닫은 호출").toEqual({ status: "error", code: "not_released" });
    expect(closed.calls, "단계를 닫은 호출의 결제 요청").toHaveLength(0);
    expect(await closedStore.listPeriodPurchases(QUERY), "단계를 닫은 호출의 행").toHaveLength(0);
  });
});
