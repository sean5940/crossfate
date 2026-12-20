// @vitest-environment node
/**
 * TC-fortune-calendar-008: 산 주에 직접 보낸 결제 시작 요청은 결제 요청을 내지 않는다.
 * 환불된 주만 새 행으로 다시 산다. 같은 단언을 메모리·D1(`sqliteD1()`)·파일 구매 저장소 셋에서 돈다.
 * 파일 저장소의 기간 행 seed 가 서지 않으면 `settle` 로 받아 expect 가 실패하게 한다(TASK-3 이 채우기 전의 정상 red).
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구 정본은 UXDR-0006 의 이번 주 상세 자리 문구다.
 *   uxkey:ux.fortune_calendar.01.deep_area  uxkey:ux.fortune_calendar.01.deep_title  uxkey:ux.fortune_calendar.01.toc_item
 *   uxkey:ux.fortune_calendar.01.open_button  uxkey:ux.fortune_calendar.01.buy_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { confirmPeriodPayment, startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";

import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";
import { ALL_STORE_KINDS } from "./support/purchase-stores";
import type { PurchaseWorld } from "./support/purchase-stores";
import { purchaseSeed } from "./support/purchases";
import { countingRequester } from "./support/stubs";
import {
  SESSION_O,
  resetFortuneCalendar,
  useGroups,
  useNow,
  usePurchases,
  useReleased,
  useSession,
  useWeeklyViews,
} from "./support/module-mocks";
import { WEEK_DEEP_CANON, actualDeepMessages, deepAreaOf, describeThrown, keyOf, startDeps, valueOrThrown, worldOf } from "./support/b11-deep-reading";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
vi.setConfig({ testTimeout: 60_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const NOW = kstAt("2026-10-15", "12:00:00");
const START = { product: "week-deep", subjectId: "m-fc-x", locale: "ko" } as const;
const WEEK = "2026-10-12";
const QUERY = { product: "week-deep", subjectId: "m-fc-x" } as const;

const KEY_PAIRS = [
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "deep_title"), registry: "uxkey:ux.fortune_calendar.01.deep_title" },
  { actual: fcKey("01", "toc_item"), registry: "uxkey:ux.fortune_calendar.01.toc_item" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
] as const;

beforeEach(() => {
  useNow(NOW);
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(SESSION_O);
});

async function listIds(world: PurchaseWorld): Promise<string[]> {
  const rows = await world.store.listPeriodPurchases(QUERY);
  return rows.map((row) => row.id);
}

async function startOnce(world: PurchaseWorld) {
  const { requester, calls } = countingRequester();
  const result = await settle(() => startPeriodPurchase(START, null, startDeps(world.store, NOW, requester)));
  return { result: valueOrThrown(result), calls };
}

it("TC-fortune-calendar-008 산 주에 직접 보낸 결제 시작 요청은 결제 요청을 내지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualDeepMessages("week-deep", WEEK, true), WEEK_DEEP_CANON);

  for (const kind of ALL_STORE_KINDS) {
    // (가) 열기 전 구매가 있는 주는 이미 산 주라 결제 요청 없이 already_bought 가 나온다.
    const bought = purchaseSeed("week-deep", "preOpen");
    const worldA = await worldOf(kind, [bought]);
    try {
      const { result, calls } = await startOnce(worldA);
      expect(result, `[${kind}] (가) 시작 결과`).toEqual({ status: "error", code: "already_bought" });
      expect(calls, `[${kind}] (가) 결제 요청`).toHaveLength(0);
      expect(await listIds(worldA), `[${kind}] (가) 행`).toEqual([worldA.idOf(bought.id)]);
    } finally {
      worldA.dispose();
    }

    // (나) 결제 확인 전 행만 있는 주는 같은 행을 다시 써서 결제 요청이 한 번 나간다.
    const pending = purchaseSeed("week-deep", "pending");
    const worldB = await worldOf(kind, [pending]);
    try {
      const pendingId = worldB.idOf(pending.id);
      const { result, calls } = await startOnce(worldB);
      expect(result, `[${kind}] (나) 시작 결과`).toMatchObject({ status: "started", purchaseId: pendingId, periodKey: WEEK });
      expect(calls.map((call) => call.orderId), `[${kind}] (나) 결제 요청 주문 id`).toEqual([pendingId]);
      expect(await listIds(worldB), `[${kind}] (나) 행`).toEqual([pendingId]);
    } finally {
      worldB.dispose();
    }

    // (다) 환불된 행만 있는 주는 새 행으로 다시 산다. 환불된 행은 그대로 남고 확인 뒤 열기 전 표시가 선다.
    // 파일 저장소는 열람한 뒤 환불된 행을 공개 메서드로 만들 수 없어 열람 시각 없는 환불 행으로 둔다(purchase-stores.ts 머리 주석).
    const refunded = purchaseSeed("week-deep", "refunded", kind === "file" ? {} : { openedAt: kstAt("2026-10-13", "11:00:00") });
    const worldC = await worldOf(kind, [refunded]);
    try {
      const refundedId = worldC.idOf(refunded.id);
      const before = (await worldC.store.listPeriodPurchases(QUERY)).find((row) => row.id === refundedId);
      const { result, calls } = await startOnce(worldC);
      const startedId = typeof result === "object" && result !== null && "purchaseId" in result ? String(result.purchaseId) : "";
      expect(result, `[${kind}] (다) 시작 결과`).toMatchObject({ status: "started", periodKey: WEEK });
      expect(startedId, `[${kind}] (다) 새 구매 id`).not.toBe(refundedId);
      expect(startedId, `[${kind}] (다) 새 구매 id 가 있다`).not.toBe("");
      expect(calls.map((call) => call.orderId), `[${kind}] (다) 결제 요청 주문 id`).toEqual([startedId]);
      const rows = await worldC.store.listPeriodPurchases(QUERY);
      expect(rows, `[${kind}] (다) 행 수`).toHaveLength(2);
      expect(rows.find((row) => row.id === refundedId), `[${kind}] (다) 환불된 행`).toEqual(before);
      expect(rows.find((row) => row.id === startedId)?.paymentConfirmedAt, `[${kind}] (다) 새 행은 결제 확인 전`).toBeNull();

      const confirmed = await settle(() =>
        confirmPeriodPayment({ purchaseId: startedId, paymentKey: "pk-new" }, { store: worldC.store, clock: { now: () => NOW } }),
      );
      expect(valueOrThrown(confirmed), `[${kind}] (다) 결제 확인`).toMatchObject({ status: "settled" });
      expect((await worldC.store.findPeriodPurchase({ ...QUERY, periodKey: WEEK }))?.id, `[${kind}] (다) 고른 행`).toBe(startedId);

      usePurchases(worldC.store);
      const page = await settleRender("match-page", { id: "m-fc-x" });
      const area = deepAreaOf(page.html, "01", WEEK_DEEP_CANON.title as string);
      expect(area, `[${kind}] (다) 이번 주 상세 자리 (렌더 던짐: ${describeThrown(page.thrown)})`).not.toBeNull();
      expect(area?.keys.filter((key) => key === keyOf("01", "toc_item")), `[${kind}] (다) 목차 항목`).toHaveLength(3);
      expect(area?.keys, `[${kind}] (다) 열어보기 버튼`).toContain(keyOf("01", "open_button"));
      expect(area?.keys, `[${kind}] (다) 구매 버튼 없음`).not.toContain(keyOf("01", "buy_button"));
    } finally {
      worldC.dispose();
    }
  }
});
