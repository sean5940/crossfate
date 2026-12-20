// @vitest-environment node
/**
 * 멤버가 0명이 되어 지워진 그룹에서 나간 멤버의 그룹 상세는 각자의 결과에 동료가 모두 떠났다는 문구로 남고 환불되지 않는지 본다.
 * TC-fortune-calendar-086. 멤버 A(만든 사람)·B·C 그룹 G 에서 순서대로 한다.
 * (1) 2027-03-01 10:00 에 C 가 그룹 상세를 사서 연다. (2) C 가 나간다. (3) 11:00 에 B 가 사서 연다. (4) A 가 나간다. (5) B 가 나간다.
 * 기준 시각 2027-03-02 12:00 에 결과 페이지 r-b·r-c 를 각자 쿠키로 그리고 판 읽기·그룹 링크 읽기·그룹 주소를 본다.
 * 결제 시작·확인·열어보기가 모두 성공했다는 단언(양성 대조)을 가장 먼저 둔다. 스텁 위에서는 판이 없어 판이 안 보이는 쪽 단언이 저절로 통과하기 때문이다.
 * 환불 취소 포트 대역은 어디에도 이어 두지 않고 부르면 세는 대역이라 0회 단언은 호출 경로가 생길 때만 뜻이 있다. 전역 fetch 감시와 함께 둔다.
 *
 * Key 는 화면 명세 07·09 의 레지스트리와 먼저 맞춘다. 문구는 UXDR-0008 2절 표와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.kept_title  uxkey:ux.fortune_calendar.09.kept_group
 *   uxkey:ux.fortune_calendar.09.all_left_notice  uxkey:ux.fortune_calendar.09.deep_member  uxkey:ux.fortune_calendar.09.axis_score
 *   uxkey:ux.fortune_calendar.09.work_tips  uxkey:ux.fortune_calendar.09.open_button  uxkey:ux.fortune_calendar.07.no_group_notice
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { groupPath } from "@/server/groups/group-actions";
import { getKeptDeepPanels } from "@/server/groups/kept-view";
import { getResultGroupArea } from "@/server/groups/result-group-area";

import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { countingCanceller } from "./support/approval";
import { registryKey } from "./support/b07-page";
import { countKey, describeThrown, keyOf } from "./support/b11-deep-reading";
import { callGroupRoute, renderGroup, sessionOf } from "./support/b17-group-env";
import { confirmGroupDeep, keptAreasIn, openGroupDeep, renderResultAs, setupAllLeftWorld, startGroupDeep } from "./support/b23-kept";
import { kstAt } from "./support/dates";
import { GROUP_CREATED_AT, GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useNow } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { blockFetch } from "./support/stubs";

vi.setConfig({ testTimeout: 240_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  vi.unstubAllGlobals();
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "kept_title"), registry: "uxkey:ux.fortune_calendar.09.kept_title" },
  { actual: fcKey("09", "kept_group"), registry: "uxkey:ux.fortune_calendar.09.kept_group" },
  { actual: fcKey("09", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.09.all_left_notice" },
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("07", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.07.no_group_notice" },
] as const;
const [KEPT_AREA, , , ALL_LEFT_NOTICE, KEPT_MEMBER, KEPT_AXIS, KEPT_TIPS, KEPT_OPEN, NO_GROUP_NOTICE] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [
  string, string, string, string, string, string, string, string, string
];
/** 레지스트리에 없는 이름이다. 어느 화면 번호의 구매 버튼도 이 판에 없어야 하므로 이름만으로 센다. */
const KEPT_BUY = keyOf("09", "buy_button");

const GROUP = GROUP_IDS.G;
const C_STARTS = kstAt("2027-03-01", "10:00:00");
const B_STARTS = kstAt("2027-03-01", "11:00:00");
const RENDER_AT = kstAt("2027-03-02", "12:00:00");

const KEPT_TITLE = KEPT_PANEL_MESSAGES_KO.title(2027);
const KEPT_GROUP_LINE = "2027년 2월 1일에 만든 그룹 · 내가 나온 그룹";
const KEPT_ALL_LEFT = "동료가 모두 떠나 보여 줄 궁합이 없어요.";

it("TC-fortune-calendar-086 멤버가 0명이 되어 지워진 그룹에서 나간 멤버의 그룹 상세는 각자의 결과에 동료가 모두 떠났다는 문구로 남고 환불되지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(
    { title: KEPT_PANEL_MESSAGES_KO.title(2027), groupLine: KEPT_PANEL_MESSAGES_KO.groupLine(GROUP_CREATED_AT, "left"), allLeft: KEPT_PANEL_MESSAGES_KO.allLeft },
    { title: KEPT_TITLE, groupLine: KEPT_GROUP_LINE, allLeft: KEPT_ALL_LEFT },
  );

  const world = setupAllLeftWorld(watch, { members: ["A", "B", "C"], creator: "A", now: C_STARTS });
  const fetchWatch = blockFetch();
  const canceller = countingCanceller();

  // (1) C 가 사서 열고 (2) 나간다.
  const purchaseC = await startGroupDeep(world, "C", GROUP, C_STARTS);
  expect(purchaseC, "(1) C 의 결제 시작에서 받은 구매 id").not.toBe("");
  expect(await confirmGroupDeep(world, purchaseC, C_STARTS), "(1) C 의 결제 확인").toBe("settled");
  expect((await openGroupDeep(GROUP, "C")).status, "(1) C 의 열어보기").toBe(200);
  const leftC = await callGroupRoute("groups-leave", GROUP, sessionOf("C"));
  expect({ status: leftC.status, groupDeleted: leftC.json?.groupDeleted, thrown: leftC.thrown }, "(2) C 의 나가기").toEqual({ status: 200, groupDeleted: false, thrown: null });
  const panelsOfC = await world.groups.listKeptPanels("r-c");
  expect(panelsOfC.map((panel) => ({ reason: panel.reason, viewerMemberNo: panel.viewerMemberNo, year: panel.year })), "(2) C 의 남은 판").toEqual([{ reason: "left", viewerMemberNo: 3, year: 2027 }]);
  expect((await world.groups.listKeptPeers(purchaseC)).map((peer) => peer.peerResultId), "(2) C 판의 동료").toEqual(["r-a", "r-b"]);

  // (3) B 가 사서 열고 (4) A 가 나간다.
  useNow(B_STARTS);
  const purchaseB = await startGroupDeep(world, "B", GROUP, B_STARTS);
  expect(purchaseB, "(3) B 의 결제 시작에서 받은 구매 id").not.toBe("");
  expect(await confirmGroupDeep(world, purchaseB, B_STARTS), "(3) B 의 결제 확인").toBe("settled");
  expect((await openGroupDeep(GROUP, "B")).status, "(3) B 의 열어보기").toBe(200);
  const openedAtBefore = {
    c: (await world.purchases.findById(purchaseC))?.openedAt ?? null,
    b: (await world.purchases.findById(purchaseB))?.openedAt ?? null,
  };
  expect(openedAtBefore.c !== null && openedAtBefore.b !== null, "(1)·(3) 두 구매의 열람 시각이 남음").toBe(true);
  const leftA = await callGroupRoute("groups-leave", GROUP, sessionOf("A"));
  expect({ status: leftA.status, groupDeleted: leftA.json?.groupDeleted, thrown: leftA.thrown }, "(4) A 의 나가기").toEqual({ status: 200, groupDeleted: false, thrown: null });
  expect((await world.groups.listKeptPeers(purchaseC)).map((peer) => peer.peerResultId), "(4) A 가 나간 뒤 C 판의 동료").toEqual(["r-b"]);

  // (5) B 가 마지막으로 나가 그룹이 지워진다.
  const leftB = await callGroupRoute("groups-leave", GROUP, sessionOf("B"));
  expect({ status: leftB.status, json: leftB.json, thrown: leftB.thrown }, "(5) B 의 나가기").toEqual({ status: 200, json: { status: "left", groupDeleted: true }, thrown: null });
  expect({ group: await world.groups.findGroup(GROUP), members: await world.groups.listMembers(GROUP) }, "(5) 지워진 그룹").toEqual({ group: null, members: [] });
  const panelsOfB = await world.groups.listKeptPanels("r-b");
  expect(panelsOfB.map((panel) => ({ reason: panel.reason, viewerMemberNo: panel.viewerMemberNo })), "(5) B 의 남은 판").toEqual([{ reason: "left", viewerMemberNo: 2 }]);
  expect({ b: await world.groups.listKeptPeers(purchaseB), c: await world.groups.listKeptPeers(purchaseC) }, "(5) 두 판의 동료").toEqual({ b: [], c: [] });

  // 기준 시각 2027-03-02 12:00 의 결과 페이지 둘.
  useNow(RENDER_AT);
  for (const [viewer, resultId] of [["B", "r-b"], ["C", "r-c"]] as const) {
    const rendered = await renderResultAs(viewer, resultId);
    const areas = keptAreasIn(rendered.html);
    expect(areas, `${resultId} 결과 페이지의 남은 판 수 (렌더 던짐: ${describeThrown(rendered.thrown)})`).toHaveLength(1);
    const area = areas[0];
    expect(
      {
        title: area?.title,
        group: area?.group,
        allLeft: area?.keys.filter((key) => key === ALL_LEFT_NOTICE).length,
        absent: [KEPT_MEMBER, KEPT_AXIS, KEPT_TIPS, KEPT_OPEN, KEPT_BUY].map((key) => area?.keys.filter((found) => found === key).length),
        groupHref: rendered.html.includes(groupPath("ko", GROUP)),
        keptAreas: countKey(rendered.html, KEPT_AREA),
      },
      `${resultId} 결과 페이지의 남은 판`,
    ).toEqual({ title: KEPT_TITLE, group: KEPT_GROUP_LINE, allLeft: 1, absent: [0, 0, 0, 0, 0], groupHref: false, keptAreas: 1 });

    const cookie = cookieHeaderOf(sessionOf(viewer));
    const panels = await settle(() => getKeptDeepPanels(resultId, cookie));
    expect(panels.ok ? panels.value.map((panel) => panel.state.kind) : describeThrown(panels.thrown), `${resultId} 의 getKeptDeepPanels 상태`).toEqual(["all_left"]);
    const links = await settle(() => getResultGroupArea(resultId, "ko", cookie));
    expect(links.ok ? links.value?.links : describeThrown(links.thrown), `${resultId} 의 getResultGroupArea 링크`).toEqual([]);
  }

  // 지워진 그룹의 주소는 그룹 없음 표시뿐이다.
  const groupPage = await renderGroup(sessionOf("B"), GROUP);
  expect({ noGroup: countKey(groupPage.html, NO_GROUP_NOTICE), thrown: describeThrown(groupPage.thrown) }, "B 의 쿠키로 지워진 그룹 주소").toEqual({ noGroup: 1, thrown: "null" });

  // 두 구매는 결제 확인 상태 그대로이고 환불도 바깥 호출도 없다.
  const rows = {
    c: await world.purchases.findById(purchaseC),
    b: await world.purchases.findById(purchaseB),
  };
  expect(
    {
      confirmed: [rows.c?.paymentConfirmedAt != null, rows.b?.paymentConfirmedAt != null],
      refundedAt: [rows.c?.refundedAt ?? null, rows.b?.refundedAt ?? null],
      openedAt: { c: rows.c?.openedAt ?? null, b: rows.b?.openedAt ?? null },
      cancelCalls: canceller.calls.length,
      fetchCalls: fetchWatch.urls.length,
      paymentRequests: world.requests.calls.length,
    },
    "두 구매의 상태와 바깥 호출",
  ).toEqual({ confirmed: [true, true], refundedAt: [null, null], openedAt: openedAtBefore, cancelCalls: 0, fetchCalls: 0, paymentRequests: 2 });
});
