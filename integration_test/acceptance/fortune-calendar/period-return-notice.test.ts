// @vitest-environment node
/**
 * 경계를 넘긴 결제가 시작한 주·해로 기록되고 복귀가 산 기간 자리에 결제 확인 문구를 보이는지 본다. TC-fortune-calendar-055.
 * 이번 주 상세는 일요일 밤에 시작해 월요일에 확인한다. 올해 상세와 그룹 상세는 12월 31일 밤에 시작해 1월 1일에 확인한다.
 *
 * Key 는 화면 명세 01·03 의 레지스트리와 먼저 맞춰 본다. 문구는 UXDR-0005 2절 결제 복귀 표와 UXDR-0006 2절 상세 자리 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.deep_area  uxkey:ux.fortune_calendar.01.deep_title  uxkey:ux.fortune_calendar.01.paid_notice
 *   uxkey:ux.fortune_calendar.01.buy_button  uxkey:ux.fortune_calendar.01.open_button
 *   uxkey:ux.fortune_calendar.03.deep_area  uxkey:ux.fortune_calendar.03.deep_title  uxkey:ux.fortune_calendar.03.paid_notice
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 * 스텁 위에서는 구매·복귀 주소·렌더가 모두 비어 있다. 기대값은 객체로 모아 한 번에 견주고 던짐은 글자로 받아 단언이 실패하게 한다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { parsePaidMarker, periodReturnPath } from "@/server/fortune-calendar/products";
import { confirmPeriodPayment, startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import type { StartPeriodPurchaseDeps } from "@/server/fortune-calendar/start-purchase";
import { ownershipCookieHeader } from "@/server/groups/__tests__/fixtures";
import type { GroupStore } from "@/server/groups/group-store";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { isCurrentMember } from "@/server/groups/viewer";
import type { PeriodProduct, PurchaseStore } from "@/server/purchases/purchase-store";

import { findByKey, parseHtml } from "../open-to-unlock/support/dom-reading";
import { weekForbidden } from "./support/b08-week-deep";
import { confirmViaAction, redirectOfRow, stubPortoneEnv } from "./support/b26-confirm-redirect";
import { prepareStores, registryKey, renderMatchPage, renderResultPage, textsOfKey } from "./support/b07-page";
import {
  WEEK_DEEP_CANON,
  actualDeepMessages,
  countKey,
  deepAreaOf,
  describeThrown,
  keyOf,
  previousSiblingKeyOf,
  startDeps,
  textsInDeepArea,
  yearDeepCanon,
} from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { leakedIn } from "./support/forbidden";
import { GROUP_CREATED_AT, GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { SESSION_O, resetFortuneCalendar, useGroups, useNow, usePurchases, useRequester, useSession } from "./support/module-mocks";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { countingRequester } from "./support/stubs";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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

// 결제 대행사 승인 조회(`fetchPayment`)를 대역으로 바꾼다(support/approval.ts 머리 주석).
const approval = vi.hoisted(() => ({ current: null as null | ReturnType<typeof import("./support/approval").countingApprovalModule> }));
vi.mock("@/lib/payment/portoneClient", async (importOriginal) => {
  const { countingApprovalModule } = await import("./support/approval");
  approval.current = countingApprovalModule({ ok: false, retryable: true });
  return { ...(await importOriginal<object>()), ...approval.current.overrides };
});

afterEach(() => {
  resetFortuneCalendar();
  vi.unstubAllEnvs();
});

beforeEach(() => {
  useSession(SESSION_O);
});

const KEY_PAIRS = [
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "deep_title"), registry: "uxkey:ux.fortune_calendar.01.deep_title" },
  { actual: fcKey("01", "paid_notice"), registry: "uxkey:ux.fortune_calendar.01.paid_notice" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("03", "deep_area"), registry: "uxkey:ux.fortune_calendar.03.deep_area" },
  { actual: fcKey("03", "deep_title"), registry: "uxkey:ux.fortune_calendar.03.deep_title" },
  { actual: fcKey("03", "paid_notice"), registry: "uxkey:ux.fortune_calendar.03.paid_notice" },
] as const;
const WEEK_PAID = registryKey(KEY_PAIRS[2].registry);
const WEEK_BUY = registryKey(KEY_PAIRS[3].registry);
const WEEK_OPEN = registryKey(KEY_PAIRS[4].registry);
const YEAR_PAID = registryKey(KEY_PAIRS[7].registry);

// 상세 이름이 들어간 제목과 결제 확인 문구는 ADR-0029 2.9 에 따라 운영 문구 상수에서 읽는다.
const WEEK_PAID_TEXT = WEEK_DEEP_CANON.paidNotice as string;
const WEEK_TITLE_NOW = WEEK_DEEP_CANON.title as string;
const WEEK_TITLE_PAST = periodDeepMessagesKo("week-deep", "2026-10-12", false).title;
const YEAR_2026_CANON = yearDeepCanon(2026);

interface Crossing {
  started: string;
  startedKey: string;
  rowKey: string | null;
  rowViewer: string | null;
  settled: boolean;
  path: string;
}

interface CrossingInput {
  store: PurchaseStore;
  deps: StartPeriodPurchaseDeps;
  product: PeriodProduct;
  subjectId: string;
  viewerResultId?: string;
  cookie: string | null;
  startAt: Date;
  confirmAt: Date;
  paymentKey: string;
  groups?: GroupStore;
}

/** 경계 전에 결제를 시작하고 경계 뒤에 확인한 다음 저장된 행과 복귀 주소를 읽는다. 던짐은 글자로 받는다. */
async function crossBoundary(input: CrossingInput): Promise<Crossing> {
  const started = await settle(() => startPeriodPurchase({ product: input.product, subjectId: input.subjectId, locale: "ko" }, input.cookie, input.deps));
  const startedValue = started.ok ? started.value : null;
  const purchaseId = startedValue?.status === "started" ? startedValue.purchaseId : "";
  await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: input.paymentKey }, { store: input.store, clock: { now: () => input.confirmAt } }));
  const viewer = input.viewerResultId;
  const rows = await settle(() => input.store.listPeriodPurchases({ product: input.product, subjectId: input.subjectId, ...(viewer === undefined ? {} : { viewerResultId: viewer }) }));
  const row = rows.ok ? (rows.value.find((one) => one.id === purchaseId) ?? rows.value[0] ?? null) : null;
  const groups = input.groups;
  const stillMember = viewer === undefined || groups === undefined ? null : await settle(() => isCurrentMember(input.subjectId, viewer, { groups }));
  const path = await settle(() =>
    periodReturnPath({
      product: input.product,
      subjectId: input.subjectId,
      locale: "ko",
      periodKey: row?.periodKey ?? "",
      now: input.confirmAt,
      ...(viewer === undefined ? {} : { viewerResultId: viewer }),
      ...(stillMember === null ? {} : { groupStillMember: stillMember.ok ? stillMember.value : false }),
    }),
  );
  return {
    started: startedValue === null ? describeThrown(started.ok ? "" : started.thrown) : startedValue.status,
    startedKey: startedValue?.status === "started" ? startedValue.periodKey : "",
    rowKey: row?.periodKey ?? null,
    rowViewer: row?.viewerResultId ?? null,
    settled: row?.paymentConfirmedAt != null,
    path: path.ok ? path.value : describeThrown(path.thrown),
  };
}

interface ActionCrossing {
  keys: unknown;
  redirectTo: unknown;
  fromRow: string;
}

/** 경계 전에 시작하고 경계 뒤에 서버 액션 `confirmPayment` 로 확인해 반환값과 같은 행의 `periodConfirmRedirect` 값을 읽는다. */
async function crossBoundaryByAction(input: CrossingInput & { actions: Parameters<typeof confirmViaAction>[0] }): Promise<ActionCrossing> {
  const started = await settle(() => startPeriodPurchase({ product: input.product, subjectId: input.subjectId, locale: "ko" }, input.cookie, input.deps));
  const purchaseId = started.ok && started.value.status === "started" ? started.value.purchaseId : "";
  const confirmed = await confirmViaAction(input.actions, approval.current, { purchaseId, product: input.product, targetId: input.subjectId, at: input.confirmAt });
  const value = confirmed.ok ? confirmed.value : describeThrown(confirmed.thrown);
  const viewer = input.viewerResultId;
  const rows = await settle(() => input.store.listPeriodPurchases({ product: input.product, subjectId: input.subjectId, ...(viewer === undefined ? {} : { viewerResultId: viewer }) }));
  const row = rows.ok ? (rows.value.find((one) => one.id === purchaseId) ?? rows.value[0] ?? null) : null;
  return {
    keys: typeof value === "object" && value !== null ? Object.keys(value) : value,
    redirectTo: typeof value === "object" && value !== null && "redirectTo" in value ? (value as { redirectTo: unknown }).redirectTo : undefined,
    fromRow: await redirectOfRow(row, input.confirmAt, input.groups),
  };
}

/** 복귀 주소의 쿼리를 페이지 인자로 읽는다. 쿼리가 없거나 문자열이 아니면 빈 인자다. */
function paramsOfRedirect(redirectTo: unknown): Record<string, string> {
  if (typeof redirectTo !== "string" || !redirectTo.includes("?")) return {};
  return Object.fromEntries(new URLSearchParams(redirectTo.slice(redirectTo.indexOf("?") + 1)));
}

function roleOfKey(html: string, key: string): string | null {
  const { document, close } = parseHtml(html);
  try {
    return findByKey(document, key)?.getAttribute("role") ?? null;
  } finally {
    close();
  }
}

describe("결제 복귀 안내", () => {
  it("TC-fortune-calendar-055 경계를 넘긴 결제는 시작한 주·해로 기록되고 복귀가 산 기간 자리에 결제 확인 문구를 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(await actualDeepMessages("week-deep", "2026-10-12", true), WEEK_DEEP_CANON);
    expectMessagesEqual({ title: (await actualDeepMessages("week-deep", "2026-10-12", false)).title ?? "" }, { title: WEEK_TITLE_PAST });
    expectMessagesEqual(await actualDeepMessages("year-deep", "2026", true), yearDeepCanon(2026));

    const { requester } = countingRequester();
    useRequester(requester);

    // (가) 이번 주 상세: 일요일 밤에 시작해 월요일에 확인한다.
    const weekStart = kstAt("2026-10-18", "23:59:30");
    const weekStore = prepareStores({ now: weekStart });
    const week = await crossBoundary({
      store: weekStore,
      deps: startDeps(weekStore, weekStart, requester),
      product: "week-deep",
      subjectId: PAIR_X.matchId,
      cookie: null,
      startAt: weekStart,
      confirmAt: kstAt("2026-10-19", "00:00:30"),
      paymentKey: "pk-055-week",
    });
    expect(week, "(가) 이번 주 상세 시작과 확인").toEqual({
      started: "started",
      startedKey: "2026-10-12",
      rowKey: "2026-10-12",
      rowViewer: null,
      settled: true,
      path: "/ko/match/m-fc-x?paid=week:2026-10-12&week=2026-10-12",
    });

    const monday = kstAt("2026-10-19", "00:01:00");
    useNow(monday);
    const plain = await renderMatchPage();
    const paid = await renderMatchPage({ paid: "week:2026-10-12", week: "2026-10-12" });
    const nextWeekForbidden = await settle(() => weekForbidden(PAIR_X.matchId, PAIR_X.pair, "2026-10-19"));
    expect(nextWeekForbidden.ok, `2026-10-19 주 금지 목록을 만들지 못했다: ${nextWeekForbidden.ok ? "" : describeThrown(nextWeekForbidden.thrown)}`).toBe(true);
    expect(
      {
        plainKeys: deepAreaOf(plain.html, "01", WEEK_TITLE_NOW)?.keys ?? [],
        plainPaidCount: countKey(plain.html, WEEK_PAID),
        plainLeaked: nextWeekForbidden.ok ? leakedIn(nextWeekForbidden.value, plain.html) : ["금지 목록 없음"],
        paidKeys: deepAreaOf(paid.html, "01", WEEK_TITLE_PAST)?.keys ?? [],
        paidTexts: textsOfKey(paid.html, WEEK_PAID),
        paidPrevious: previousSiblingKeyOf(paid.html, WEEK_PAID),
        paidRole: roleOfKey(paid.html, WEEK_PAID),
      },
      "(가) 복귀 전후 궁합 페이지",
    ).toEqual({
      plainKeys: expect.arrayContaining([WEEK_BUY]),
      plainPaidCount: 0,
      plainLeaked: [],
      paidKeys: expect.arrayContaining([WEEK_OPEN]),
      paidTexts: [WEEK_PAID_TEXT],
      paidPrevious: keyOf("01", "deep_title"),
      paidRole: "status",
    });

    // (나) 올해 상세: 12월 31일 밤에 시작해 1월 1일에 확인한다.
    const yearStart = kstAt("2026-12-31", "23:59:30");
    const yearStore = prepareStores({ now: yearStart });
    const year = await crossBoundary({
      store: yearStore,
      deps: startDeps(yearStore, yearStart, requester),
      product: "year-deep",
      subjectId: "r-x",
      cookie: null,
      startAt: yearStart,
      confirmAt: kstAt("2027-01-01", "00:00:30"),
      paymentKey: "pk-055-year",
    });
    expect(year, "(나) 올해 상세 시작과 확인").toEqual({
      started: "started",
      startedKey: "2026",
      rowKey: "2026",
      rowViewer: null,
      settled: true,
      path: "/ko/result/r-x?paid=year:2026&year=2026",
    });
    useNow(kstAt("2027-01-01", "00:01:00"));
    const yearPaid = await renderResultPage({ paid: "year:2026", year: "2026" });
    expect(
      { texts: textsInDeepArea(yearPaid.html, "03", YEAR_2026_CANON.title as string, "paid_notice"), pageCount: countKey(yearPaid.html, YEAR_PAID) },
      "(나) 복귀 주소의 결과 페이지",
    ).toEqual({ texts: [YEAR_2026_CANON.paidNotice], pageCount: 1 });

    // (다) 그룹 상세: B 의 쿠키로 (나)와 같은 시각에 한다.
    const groupStore = createMemoryGroupStore({
      groups: [{ id: GROUP_IDS.G, creatorResultId: "r-a", createdAt: kstAt("2026-12-01", "10:00:00"), nextMemberNo: 3 }],
      members: [
        { groupId: GROUP_IDS.G, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT },
        { groupId: GROUP_IDS.G, resultId: "r-b", memberNo: 2, joinedAt: GROUP_CREATED_AT },
      ],
    });
    const groupPurchases = prepareStores({ now: yearStart });
    useGroups(groupStore);
    const cookie = await settle(() => ownershipCookieHeader(["r-b"]));
    const group = await crossBoundary({
      store: groupPurchases,
      deps: { ...startDeps(groupPurchases, yearStart, requester), groups: groupStore, owners: { ownedResultIds: async () => ["r-b"] } },
      product: "group-deep",
      subjectId: GROUP_IDS.G,
      viewerResultId: "r-b",
      cookie: cookie.ok ? cookie.value : null,
      startAt: yearStart,
      confirmAt: kstAt("2027-01-01", "00:00:30"),
      paymentKey: "pk-055-group",
      groups: groupStore,
    });
    expect(group, "(다) 그룹 상세 시작과 확인").toEqual({
      started: "started",
      startedKey: "2026",
      rowKey: "2026",
      rowViewer: "r-b",
      settled: true,
      path: `/ko/group/${GROUP_IDS.G}?paid=group:2026&year=2026`,
    });

    // (라) 폼에 기간 값을 실어 보내도 저장된 기간 키는 서버 시각의 기간이다.
    const forgedStore = prepareStores({ now: weekStart });
    const form = new FormData();
    form.set("locale", "ko");
    form.set("productId", "week-deep");
    form.set("targetId", PAIR_X.matchId);
    form.set("periodKey", "2026-10-05");
    form.set("consent", "on");
    // 서버 액션이 시스템 시각을 읽어도 같은 시각이 나오도록 Date 만 고정한다.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(weekStart);
    const action = await settle(async () => (await import("@/app/actions")).unlockReport({}, form));
    vi.useRealTimers();
    const forgedRows = await settle(() => forgedStore.listPeriodPurchases({ product: "week-deep", subjectId: PAIR_X.matchId }));
    expect(
      { action: action.ok ? "returned" : describeThrown(action.thrown), keys: forgedRows.ok ? forgedRows.value.map((row) => row.periodKey) : describeThrown(forgedRows.thrown) },
      "(라) 폼에 실은 기간 값과 저장된 기간 키",
    ).toEqual({ action: "returned", keys: ["2026-10-12"] });

    // (마) 새 저장소에서 (가)~(다)의 시작을 다시 하고 확인을 서버 액션 confirmPayment 로 한다. 반환값의 redirectTo 로 페이지를 그린다.
    stubPortoneEnv();
    const actionModule = await settle(() => import("@/app/actions"));
    expect(actionModule.ok, `(마) 서버 액션을 불러오지 못했다: ${actionModule.ok ? "" : describeThrown(actionModule.thrown)}`).toBe(true);
    if (!actionModule.ok) return;
    const actions = actionModule.value;

    const weekActionStore = prepareStores({ now: weekStart });
    const weekByAction = await crossBoundaryByAction({
      store: weekActionStore,
      deps: startDeps(weekActionStore, weekStart, requester),
      product: "week-deep",
      subjectId: PAIR_X.matchId,
      cookie: null,
      startAt: weekStart,
      confirmAt: kstAt("2026-10-19", "00:00:30"),
      paymentKey: "pk-055-week-action",
      actions,
    });
    useNow(monday);
    const weekActionPaid = await renderMatchPage(paramsOfRedirect(weekByAction.redirectTo));
    expect(weekByAction, "(마) 이번 주 상세 서버 액션 반환값").toEqual({ keys: ["redirectTo"], redirectTo: week.path, fromRow: week.path });
    expect(
      {
        keys: deepAreaOf(weekActionPaid.html, "01", WEEK_TITLE_PAST)?.keys ?? [],
        texts: textsOfKey(weekActionPaid.html, WEEK_PAID),
        previous: previousSiblingKeyOf(weekActionPaid.html, WEEK_PAID),
        role: roleOfKey(weekActionPaid.html, WEEK_PAID),
        count: countKey(weekActionPaid.html, WEEK_PAID),
      },
      "(마) 이번 주 상세 반환 주소의 인자 렌더",
    ).toEqual({
      keys: expect.arrayContaining([WEEK_OPEN]),
      texts: [WEEK_PAID_TEXT],
      previous: keyOf("01", "deep_title"),
      role: "status",
      count: 1,
    });

    const yearActionStore = prepareStores({ now: yearStart });
    const yearByAction = await crossBoundaryByAction({
      store: yearActionStore,
      deps: startDeps(yearActionStore, yearStart, requester),
      product: "year-deep",
      subjectId: "r-x",
      cookie: null,
      startAt: yearStart,
      confirmAt: kstAt("2027-01-01", "00:00:30"),
      paymentKey: "pk-055-year-action",
      actions,
    });
    useNow(kstAt("2027-01-01", "00:01:00"));
    const yearActionPaid = await renderResultPage(paramsOfRedirect(yearByAction.redirectTo));
    expect(yearByAction, "(마) 올해 상세 서버 액션 반환값").toEqual({ keys: ["redirectTo"], redirectTo: year.path, fromRow: year.path });
    expect(
      { texts: textsInDeepArea(yearActionPaid.html, "03", YEAR_2026_CANON.title as string, "paid_notice"), pageCount: countKey(yearActionPaid.html, YEAR_PAID) },
      "(마) 올해 상세 반환 주소의 결과 페이지",
    ).toEqual({ texts: [YEAR_2026_CANON.paidNotice], pageCount: 1 });

    const groupActionStore = createMemoryGroupStore({
      groups: [{ id: GROUP_IDS.G, creatorResultId: "r-a", createdAt: kstAt("2026-12-01", "10:00:00"), nextMemberNo: 3 }],
      members: [
        { groupId: GROUP_IDS.G, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT },
        { groupId: GROUP_IDS.G, resultId: "r-b", memberNo: 2, joinedAt: GROUP_CREATED_AT },
      ],
    });
    const groupActionPurchases = prepareStores({ now: yearStart });
    useGroups(groupActionStore);
    const groupByAction = await crossBoundaryByAction({
      store: groupActionPurchases,
      deps: { ...startDeps(groupActionPurchases, yearStart, requester), groups: groupActionStore, owners: { ownedResultIds: async () => ["r-b"] } },
      product: "group-deep",
      subjectId: GROUP_IDS.G,
      viewerResultId: "r-b",
      cookie: cookie.ok ? cookie.value : null,
      startAt: yearStart,
      confirmAt: kstAt("2027-01-01", "00:00:30"),
      paymentKey: "pk-055-group-action",
      groups: groupActionStore,
      actions,
    });
    expect(groupByAction, "(마) 그룹 상세 서버 액션 반환값").toEqual({ keys: ["redirectTo"], redirectTo: group.path, fromRow: group.path });
    // 아래 블록은 (다)까지와 같은 그룹 저장소에서 돈다.
    useGroups(groupStore);

    // 사지 않은 주를 가리키거나 꼴이 깨진 표지에는 결제 확인 문구가 없다.
    usePurchases(weekStore);
    useNow(monday);
    const unbought = await renderMatchPage({ paid: "week:2026-10-05", week: "2026-10-05" });
    const broken = await renderMatchPage({ paid: "week:garbage" });
    expect(parsePaidMarker("week:garbage"), "깨진 표지").toBeNull();
    expect(
      { unbought: countKey(unbought.html, WEEK_PAID), broken: countKey(broken.html, WEEK_PAID) },
      "사지 않은 주나 깨진 표지의 결제 확인 문구 수",
    ).toEqual({ unbought: 0, broken: 0 });
  });
});
