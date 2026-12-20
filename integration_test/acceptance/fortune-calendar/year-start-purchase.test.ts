// @vitest-environment node
/**
 * TC-fortune-calendar-022: 올해 상세 결제는 그 결과의 올해를 대상으로 한 1,000원 단건이다.
 * 고정 시계 2027-03-01 12:00:00 KST 에서 시작 요청을 보내 결제 요청 한 번과 결제 확인 전 행 하나를 본다.
 * 전역 `fetch` 는 막고 센다(빌링키·정기 결제 요청 0회).
 *
 * 순수 함수와 저장소만 부르는 시험이라 Key 와 문구를 쓰지 않는다. 그래서 먼저 대조할 Key 쌍이 없다.
 * 문구를 그리는 올해 상세 시험은 year-past-years.test.ts 와 year-pre-open-refund.test.ts 가 UXDR-0006 정본과 먼저 대조한다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { kstAt } from "./support/dates";
import { settle } from "./support/observe";
import { countingRequester, blockFetch } from "./support/stubs";
import { resetFortuneCalendar, useReleased } from "./support/module-mocks";
import { describeThrown, startDeps, valueOrThrown } from "./support/b11-deep-reading";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
// 결과 r-x 만 `unlockReport` 의 대상 확인 저장에 넣는다(support/target-seed.ts 머리 주석).
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/target-seed")).unlockTargetsModule({ matches: [], results: ["r-x"] }),
}));

afterEach(() => {
  resetFortuneCalendar();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  useReleased(["week", "year", "group"]);
});

const NOW = kstAt("2027-03-01", "12:00:00");
const START = { product: "year-deep", subjectId: "r-x", locale: "ko" } as const;

it("TC-fortune-calendar-022 올해 상세 결제는 그 결과의 올해를 대상으로 한 1,000원 단건이다", async () => {
  const fetchSpy = blockFetch();
  vi.stubGlobal("fetch", fetchSpy.fn);
  const store = createMemoryPurchaseStore([]);
  const { requester, calls } = countingRequester();

  const result = await settle(() => startPeriodPurchase(START, null, startDeps(store, NOW, requester)));
  const settled = valueOrThrown(result);
  expect(settled, "시작 결과").toMatchObject({ status: "started", periodKey: "2027" });

  const purchaseId = typeof settled === "object" && settled !== null && "purchaseId" in settled ? String(settled.purchaseId) : "";
  expect(calls.map((call) => [call.orderId, call.amount]), "결제 요청").toEqual([[purchaseId, 1000]]);
  expect(purchaseId, `구매 id (${result.ok ? "던지지 않음" : describeThrown(result.thrown)})`).not.toBe("");

  const rows = await store.listPeriodPurchases({ product: "year-deep", subjectId: "r-x" });
  expect(rows.map((row) => [row.product, row.subjectId, row.periodKey, row.paymentConfirmedAt, row.amount]), "결제 확인 전 행").toEqual([
    ["year-deep", "r-x", "2027", null, 1000],
  ]);
  expect(fetchSpy.urls, "전역 fetch 호출").toHaveLength(0);
});
