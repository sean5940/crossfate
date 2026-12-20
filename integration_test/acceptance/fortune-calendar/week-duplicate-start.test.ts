// @vitest-environment node
/**
 * TC-fortune-calendar-017: 같은 주를 거의 같이 시작한 두 결제는 구매 행 하나와 주문 id 하나를 쓴다.
 * 두 번째 확인은 승인 없이 끝난다. 메모리·D1(`sqliteD1()`)·파일 구매 저장소 셋에서 같은 단언을 돈다.
 * (나)의 `confirmPayment` 두 번은 포트원 설정(`vi.stubEnv`)으로 `confirmPortonePayment` 를 타게 하고
 * 승인 호출은 `fetchPayment` 모듈 대체(support/approval.ts)가 센다. 이 길이 서지 않으면 N절 4 대로
 * `precheckPeriodPayment`·`confirmPeriodPayment` 의 반환값과 행 칸으로만 판정하고 그 사실을 PR 본문에 적는다.
 * 파일 저장소의 기간 행 seed 가 서지 않으면 `settle` 로 받아 expect 가 실패하게 한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구 정본은 UXDR-0006 의 이번 주 상세 자리 문구다.
 *   uxkey:ux.fortune_calendar.01.deep_area  uxkey:ux.fortune_calendar.01.open_button  uxkey:ux.fortune_calendar.01.deep_reading
 *   uxkey:ux.fortune_calendar.01.date_course  uxkey:ux.fortune_calendar.01.lotto_line  uxkey:ux.fortune_calendar.01.past_week_item
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { listBoughtPastPeriods } from "@/server/fortune-calendar/period-deep-view";
import { confirmPeriodPayment, precheckPeriodPayment, startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { runRefund } from "@/server/refund/run-refund";

import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";
import { ALL_STORE_KINDS } from "./support/purchase-stores";
import { countingCanceller } from "./support/approval";
import { countingRequester } from "./support/stubs";
import { weekForbidden } from "./support/b08-week-deep";
import { confirmViaAction, redirectOfRow, redirectShapeProblems, stubPortoneEnv } from "./support/b26-confirm-redirect";
import { PAIR_X } from "./support/pairs";
import {
  SESSION_O,
  resetFortuneCalendar,
  sessionP,
  useGroups,
  useNow,
  usePurchases,
  useReleased,
  useSession,
  useWeeklyViews,
} from "./support/module-mocks";
import {
  WEEK_DEEP_CANON,
  actualDeepMessages,
  countKey,
  deepAreaOf,
  describeThrown,
  keyOf,
  postOpen,
  startDeps,
  valueOrThrown,
  worldOf,
} from "./support/b11-deep-reading";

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

// 결제 대행사 승인 조회(`fetchPayment`)와 환불 취소 포트를 호출 수만 세는 대역으로 바꾼다(support/approval.ts 머리 주석).
const approval = vi.hoisted(() => ({ current: null as null | ReturnType<typeof import("./support/approval").countingApprovalModule> }));
vi.mock("@/lib/payment/portoneClient", async (importOriginal) => {
  const { countingApprovalModule } = await import("./support/approval");
  approval.current = countingApprovalModule({ ok: false, retryable: true });
  return { ...(await importOriginal<object>()), ...approval.current.overrides };
});
const cancelPort = vi.hoisted(() => ({ calls: [] as unknown[] }));
vi.mock("@/server/refund/payment-canceller", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getPaymentCanceller: () => ({
    cancel: async (input: unknown) => {
      cancelPort.calls.push(input);
      return { ok: true };
    },
  }),
}));

afterEach(() => {
  resetFortuneCalendar();
  vi.unstubAllEnvs();
  cancelPort.calls.length = 0;
});

const WEEK = "2026-10-12";
const START = { product: "week-deep", subjectId: "m-fc-x", locale: "ko" } as const;
const QUERY = { product: "week-deep", subjectId: "m-fc-x" } as const;
const OPEN_BODY = { product: "week-deep", subjectId: "m-fc-x", periodKey: WEEK } as const;
const PAID_KEY = "ux.fortune_calendar.01.deep_area";

const KEY_PAIRS = [
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("01", "deep_reading"), registry: "uxkey:ux.fortune_calendar.01.deep_reading" },
  { actual: fcKey("01", "date_course"), registry: "uxkey:ux.fortune_calendar.01.date_course" },
  { actual: fcKey("01", "lotto_line"), registry: "uxkey:ux.fortune_calendar.01.lotto_line" },
  { actual: fcKey("01", "past_week_item"), registry: "uxkey:ux.fortune_calendar.01.past_week_item" },
] as const;

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(SESSION_O);
});

function startedIdOf(value: unknown): string {
  return typeof value === "object" && value !== null && "purchaseId" in value ? String((value as { purchaseId: unknown }).purchaseId) : "";
}

it("TC-fortune-calendar-017 같은 주를 거의 같이 시작한 두 결제는 구매 행 하나와 주문 id 하나를 쓰고 두 번째 확인은 승인 없이 끝난다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualDeepMessages("week-deep", WEEK, true), WEEK_DEEP_CANON);

  for (const kind of ALL_STORE_KINDS) {
    const tag = `[${kind}]`;

    // (가) 세션 P 와 세션 O 가 20초 간격으로 같은 요청을 보낸다.
    const world = await worldOf(kind, []);
    const raced = await worldOf(kind, []);
    try {
      const requester = countingRequester();
      const asP = await settle(() => startPeriodPurchase(START, cookieHeaderOf(sessionP(["r-b"])), startDeps(world.store, kstAt("2026-10-14", "10:00:00"), requester.requester)));
      const asO = await settle(() => startPeriodPurchase(START, null, startDeps(world.store, kstAt("2026-10-14", "10:00:20"), requester.requester)));
      const purchaseId = startedIdOf(valueOrThrown(asP));
      expect(valueOrThrown(asP), `${tag} (가) 세션 P 결과`).toMatchObject({ status: "started", periodKey: WEEK });
      expect(valueOrThrown(asO), `${tag} (가) 세션 O 결과`).toMatchObject({ status: "started", periodKey: WEEK, purchaseId });
      expect(purchaseId, `${tag} (가) 구매 id 가 있다`).not.toBe("");
      expect(requester.calls.map((call) => [call.orderId, call.amount]), `${tag} (가) 결제 요청`).toEqual([
        [purchaseId, 1000],
        [purchaseId, 1000],
      ]);
      const rowsA = await world.store.listPeriodPurchases(QUERY);
      expect(rowsA.map((row) => [row.id, row.paymentConfirmedAt]), `${tag} (가) 행`).toEqual([[purchaseId, null]]);

      const racedRequester = countingRequester();
      const both = await Promise.all([
        settle(() => startPeriodPurchase(START, null, startDeps(raced.store, kstAt("2026-10-14", "10:00:00"), racedRequester.requester))),
        settle(() => startPeriodPurchase(START, null, startDeps(raced.store, kstAt("2026-10-14", "10:00:00"), racedRequester.requester))),
      ]);
      const racedId = startedIdOf(valueOrThrown(both[0]));
      expect(valueOrThrown(both[1]), `${tag} (가) 동시 요청 둘째 결과`).toMatchObject({ status: "started", purchaseId: racedId });
      expect(racedId, `${tag} (가) 동시 요청 구매 id 가 있다`).not.toBe("");
      expect((await raced.store.listPeriodPurchases(QUERY)).map((row) => row.id), `${tag} (가) 동시 요청 행`).toEqual([racedId]);

      // (나) 같은 구매 id 의 확인 두 번째는 승인 없이 already_settled 로 끝난다. 취소 포트는 부르지 않는다.
      const first = await settle(() => precheckPeriodPayment({ purchaseId }, { store: world.store }));
      expect(valueOrThrown(first), `${tag} (나) 첫 점검`).toMatchObject({ status: "approvable" });
      const settled = await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: "pk-1" }, { store: world.store, clock: { now: () => kstAt("2026-10-14", "10:01:00") } }));
      expect(valueOrThrown(settled), `${tag} (나) 첫 확인`).toMatchObject({ status: "settled" });
      const second = await settle(() => precheckPeriodPayment({ purchaseId }, { store: world.store }));
      expect(valueOrThrown(second), `${tag} (나) 둘째 점검`).toMatchObject({ status: "already_settled" });
      const again = await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: "pk-2" }, { store: world.store, clock: { now: () => kstAt("2026-10-14", "10:01:30") } }));
      expect(valueOrThrown(again), `${tag} (나) 둘째 확인`).toMatchObject({ status: "already_settled" });
      const row = (await world.store.listPeriodPurchases(QUERY))[0];
      expect([row?.paymentKey, row?.paymentConfirmedAt], `${tag} (나) 행의 결제 키와 확인 시각`).toEqual(["pk-1", kstAt("2026-10-14", "10:01:00")]);
      expect(cancelPort.calls, `${tag} (나) 확인 중 취소 포트`).toHaveLength(0);

      // (나) 기존 서버 액션 confirmPayment 를 같은 구매 id 로 두 번 부른다. 승인 대역 호출은 한 번이다.
      stubPortoneEnv();
      const viaAction = await worldOf(kind, []);
      try {
        usePurchases(viaAction.store);
        useNow(kstAt("2026-10-14", "10:00:00"));
        const actionStart = await settle(() => startPeriodPurchase(START, null, startDeps(viaAction.store, kstAt("2026-10-14", "10:00:00"), countingRequester().requester)));
        const actionId = startedIdOf(valueOrThrown(actionStart));
        expect(actionId, `${tag} (나) 서버 액션용 구매 id`).not.toBe("");
        const actions = await settle(() => import("@/app/actions"));
        expect(actions.ok, `${tag} (나) 서버 액션을 불러오지 못했다: ${actions.ok ? "" : describeThrown(actions.thrown)}`).toBe(true);
        const calledBefore = approval.current?.calls.length ?? 0;
        const firstAt = kstAt("2026-10-14", "10:01:00");
        const confirmFirst = actions.ok ? await confirmViaAction(actions.value, approval.current, { purchaseId: actionId, product: "week-deep", targetId: "m-fc-x", at: firstAt }) : null;
        const confirmSecond = actions.ok ? await confirmViaAction(actions.value, approval.current, { purchaseId: actionId, product: "week-deep", targetId: "m-fc-x", at: kstAt("2026-10-14", "10:01:30") }) : null;
        const confirmedRow = (await viaAction.store.listPeriodPurchases(QUERY))[0];
        const firstValue = confirmFirst === null ? null : valueOrThrown(confirmFirst);
        const redirectTo = typeof firstValue === "object" && firstValue !== null && "redirectTo" in firstValue ? (firstValue as { redirectTo: unknown }).redirectTo : undefined;
        expect(firstValue === null || typeof firstValue !== "object" ? firstValue : Object.keys(firstValue), `${tag} (나) 서버 액션 첫 호출 반환값의 키`).toEqual(["redirectTo"]);
        expect(redirectTo, `${tag} (나) 서버 액션 첫 호출 복귀 주소`).toBe(`/ko/match/m-fc-x?paid=week:${WEEK}`);
        expect(redirectTo, `${tag} (나) 복귀 주소가 periodConfirmRedirect 값과 같다`).toBe(await redirectOfRow(confirmedRow, firstAt));
        const products: Record<string, unknown> = await import("@/server/fortune-calendar/products");
        const returnPath = typeof products.periodReturnPath === "function" ? await settle(() => (products.periodReturnPath as (arg: unknown) => unknown)({ product: "week-deep", subjectId: "m-fc-x", locale: "ko", periodKey: WEEK, now: firstAt })) : null;
        expect(redirectTo, `${tag} (나) 복귀 주소가 periodReturnPath 값과 같다`).toBe(returnPath === null ? "periodReturnPath 없음" : returnPath.ok ? returnPath.value : describeThrown(returnPath.thrown));
        expect(redirectShapeProblems(redirectTo, weekForbidden(PAIR_X.matchId, PAIR_X.pair, WEEK)), `${tag} (나) 복귀 주소 꼴`).toEqual([]);
        expect(confirmSecond === null ? null : "ok" in confirmSecond, `${tag} (나) 서버 액션 둘째 호출이 돌아왔다`).toBe(true);
        const secondValue = confirmSecond === null || !confirmSecond.ok ? null : confirmSecond.value;
        expect(typeof secondValue === "object" && secondValue !== null && "redirectTo" in secondValue, `${tag} (나) 서버 액션 둘째 호출에는 redirectTo 가 없다`).toBe(false);
        // 기존 결제 실패 길의 꼴은 `{ error: string }` 이다.
        expect(typeof secondValue === "object" && secondValue !== null && typeof (secondValue as { error?: unknown }).error === "string", `${tag} (나) 서버 액션 둘째 호출은 결제 실패 길의 꼴이다`).toBe(true);
        expect((approval.current?.calls.length ?? 0) - calledBefore, `${tag} (나) 승인 호출 수`).toBe(1);
        const actionRows = await viaAction.store.listPeriodPurchases(QUERY);
        expect(actionRows.map((actionRow) => actionRow.id), `${tag} (나) 서버 액션 뒤 행`).toEqual([actionId]);
        expect(actionRows[0]?.paymentConfirmedAt, `${tag} (나) 서버 액션 뒤 결제 확인`).not.toBeNull();
        expect(cancelPort.calls, `${tag} (나) 서버 액션 중 취소 포트`).toHaveLength(0);
      } finally {
        viaAction.dispose();
      }

      // (다) 확인 뒤 다시 시작하면 already_bought 이고 결제 요청이 늘지 않는다. 저장소를 직접 불러도 같은 행을 돌려준다.
      const after = countingRequester();
      const restart = await settle(() => startPeriodPurchase(START, null, startDeps(world.store, kstAt("2026-10-14", "10:05:00"), after.requester)));
      expect(valueOrThrown(restart), `${tag} (다) 다시 시작`).toEqual({ status: "error", code: "already_bought" });
      expect(after.calls, `${tag} (다) 결제 요청`).toHaveLength(0);
      expect(await world.store.listPeriodPurchases(QUERY), `${tag} (다) 행 수`).toHaveLength(1);
      const direct = await settle(() =>
        world.store.createPendingPeriodPurchase({ ...QUERY, periodKey: WEEK, viewerResultId: null, amount: 1000, startedAt: kstAt("2026-10-14", "10:05:30") }),
      );
      expect(valueOrThrown(direct), `${tag} (다) 저장소 직접 호출`).toMatchObject({ status: "already_bought", purchase: { id: purchaseId } });

      // (라) 화면은 한 벌만 그린다. 열기 전 표시에서 열어보면 본문이 한 벌이고 한 주 뒤 지난 주 항목이 하나다.
      usePurchases(world.store);
      useNow(kstAt("2026-10-14", "12:00:00"));
      const before = await settleRender("match-page", { id: "m-fc-x" });
      expect(countKey(before.html, PAID_KEY), `${tag} (라) 열기 전 상세 자리 (렌더 던짐: ${describeThrown(before.thrown)})`).toBe(1);
      expect(deepAreaOf(before.html, "01", WEEK_DEEP_CANON.title as string)?.keys ?? [],`${tag} (라) 열기 전 열어보기 버튼`).toContain(keyOf("01", "open_button"));
      const opened = await postOpen(OPEN_BODY);
      expect(opened.status, `${tag} (라) 열어보기`).toBe(200);
      const openedPage = await settleRender("match-page", { id: "m-fc-x" });
      expect([keyOf("01", "deep_reading"), keyOf("01", "date_course"), keyOf("01", "lotto_line")].map((key) => countKey(openedPage.html, key)), `${tag} (라) 본문 한 벌`).toEqual([1, 1, 5]);
      const nextWeek = kstAt("2026-10-21", "12:00:00");
      const pastKeys = await settle(() => listBoughtPastPeriods({ ...QUERY, now: nextWeek }, { store: world.store }));
      expect(valueOrThrown(pastKeys), `${tag} (라) 지난 주 목록`).toEqual([WEEK]);
      useNow(nextWeek);
      const later = await settleRender("match-page", { id: "m-fc-x" });
      expect(countKey(later.html, keyOf("01", "past_week_item")), `${tag} (라) 지난 주 항목`).toBe(1);

      // 연 구매의 환불은 TC-fortune-calendar-016 과 같이 열람함으로 거절되고 취소 요청이 없다.
      const canceller = countingCanceller();
      const refund = await settle(() =>
        runRefund({ purchaseId, inquiryAt: kstAt("2026-10-16", "10:00:00") }, { store: world.store, canceller: canceller.canceller, clock: { now: () => kstAt("2026-10-16", "11:00:00") } }),
      );
      expect(refund.ok ? refund.value.outcome : describeThrown(refund.thrown), `${tag} (라) 환불 판정`).toBe("rejected");
      expect(canceller.calls, `${tag} (라) 취소 요청`).toHaveLength(0);
    } finally {
      world.dispose();
      raced.dispose();
    }
  }
});
