// @vitest-environment node
/**
 * TC-fortune-calendar-061: 그룹 상세를 산 뒤 들어온 동료가 산 판에 추가 결제 없이 더해진다.
 * 멤버 A·B·C 그룹 G 에서 B 가 결제 시작·확인·열어보기로 2027 그룹 상세를 연다. 결제 요청은 그 구매의 1회다.
 * D 가 초대 링크로 들어온 뒤 2027-03-02 에 B 의 쿠키로 그룹 페이지를 그리면 상세 동료가 1·3·4 셋이고 동료 4 카드에 축 점수 넷과 풀이가 있다.
 * 요령 부분도 셋이고 동료 4 의 요령은 구현 함수가 내는 값과 같다. 결제 요청은 여전히 1회이고 B 기준 구매 행은 하나다.
 * 스텁 위에서는 구매가 서지 않아 결과가 빈 값이다. 단언은 기대값 쪽에 걸어 assertion 으로 떨어뜨린다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 그룹 페이지 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.deep_member_label  uxkey:ux.fortune_calendar.07.axis_score
 *   uxkey:ux.fortune_calendar.07.axis_reading  uxkey:ux.fortune_calendar.07.tip_member  uxkey:ux.fortune_calendar.07.tip_member_label
 *   uxkey:ux.fortune_calendar.07.work_tips
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { groupWorkTip } from "@/server/groups/group-deep-content";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { countKey, describeThrown, keyOf, postOpen, textsOfKeyAll } from "./support/b11-deep-reading";
import { partyOf, peerLabel, renderGroup, sessionOf, textsInTipsArea } from "./support/b17-group-env";
import { confirmFor, joinAsD, setupGroupsWorld, startFor } from "./support/b22-group-flow";
import { kstAt } from "./support/dates";
import { GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useNow } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.setConfig({ testTimeout: 120_000 });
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
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("07", "axis_score"), registry: "uxkey:ux.fortune_calendar.07.axis_score" },
  { actual: fcKey("07", "axis_reading"), registry: "uxkey:ux.fortune_calendar.07.axis_reading" },
  { actual: fcKey("07", "tip_member"), registry: "uxkey:ux.fortune_calendar.07.tip_member" },
  { actual: fcKey("07", "tip_member_label"), registry: "uxkey:ux.fortune_calendar.07.tip_member_label" },
  { actual: fcKey("07", "work_tips"), registry: "uxkey:ux.fortune_calendar.07.work_tips" },
] as const;

const G = GROUP_IDS.G;
const BOUGHT_AT = kstAt("2027-03-01", "10:00:00");
const AFTER_JOIN = kstAt("2027-03-02", "12:00:00");
const TIPS_2027 = "2027년 같이 일하는 요령";
/** B 와 D 의 축 점수 줄이다. 점수는 손계산 기대값(90·55·85·96)이고 이름은 UXDR-0007 의 일하는 방식 축이다. */
const B_WITH_D_LINES = ["일의 속도 · 90점", "계획과 즉흥 · 55점", "말하는 방식 · 85점", "정하는 방식 · 96점"];

it("TC-fortune-calendar-061 그룹 상세를 산 뒤 들어온 동료가 산 판에 추가 결제 없이 더해진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel4: GROUP_PAGE_MESSAGES_KO.memberLabel(4) }, { memberLabel4: peerLabel(4) });

  // 전제: B 가 시작·확인·열어보기로 산 2027 그룹 상세를 연 상태.
  const world = setupGroupsWorld(watch, { groups: [{ groupId: G, members: ["A", "B", "C"] }], now: BOUGHT_AT });
  const purchaseId = await startFor(world, "B", G, BOUGHT_AT);
  expect(purchaseId, "B 의 결제 시작에서 받은 구매 id").not.toBe("");
  expect(await confirmFor(world, purchaseId, BOUGHT_AT), "B 의 결제 확인").toBe("settled");
  const opened = await postOpen({ product: "group-deep", subjectId: G, periodKey: "2027", viewerResultId: "r-b" }, cookieHeaderOf(sessionOf("B")));
  expect(opened.status, "B 의 열어보기").toBe(200);
  expect(world.requests.calls, "들어오기 전 결제 요청 수").toHaveLength(1);

  // 동작: D 가 초대 링크로 들어온다.
  const joined = await joinAsD(G, "req-061-d");
  expect({ status: joined.status, joined: joined.json?.status ?? null }, `D 의 들어오기 (던짐: ${JSON.stringify(joined.json?.thrown ?? null)})`).toEqual({ status: 200, joined: "joined" });

  useNow(AFTER_JOIN);
  const page = await renderGroup(sessionOf("B"), G);
  expect(textsOfKeyAll(page.html, keyOf("07", "deep_member_label")), `B 의 상세 동료 표시 (렌더 던짐: ${describeThrown(page.thrown)})`).toEqual([peerLabel(1), peerLabel(3), peerLabel(4)]);
  expect(countKey(page.html, keyOf("07", "deep_member")), "B 의 상세 동료 카드 수").toBe(3);

  const scores = textsOfKeyAll(page.html, keyOf("07", "axis_score"));
  expect(scores.slice(8, 12), "동료 4 카드의 축 점수 줄").toEqual(B_WITH_D_LINES);
  expect(scores, "축 점수 줄 수").toHaveLength(12);
  const readings = textsOfKeyAll(page.html, keyOf("07", "axis_reading"));
  expect(readings, "축별 풀이 수").toHaveLength(12);
  expect(readings.slice(8, 12).every((reading) => reading !== ""), "동료 4 카드의 풀이가 모두 있다").toBe(true);

  expect(textsOfKeyAll(page.html, keyOf("07", "tip_member_label")), "요령 부분의 동료 표시").toEqual([peerLabel(1), peerLabel(3), peerLabel(4)]);
  const tips = textsInTipsArea(page.html, TIPS_2027, "work_tips") ?? [];
  const expectedTip = await settle(() => groupWorkTip(partyOf("B"), { ...partyOf("D"), memberNo: 4 }, 2027).workTip);
  expect(tips, "요령 부분의 요령 줄 수").toHaveLength(3);
  expect(tips[2] ?? null, `동료 4 의 요령 (기대값 던짐: ${expectedTip.ok ? "없음" : describeThrown(expectedTip.thrown)})`).toBe(expectedTip.ok ? expectedTip.value : null);

  // 추가 결제 없이 더해진다.
  expect(world.requests.calls, "들어온 뒤 결제 요청 수").toHaveLength(1);
  const rows = await world.purchases.listPeriodPurchases({ product: "group-deep", subjectId: G, viewerResultId: "r-b" });
  expect(rows, "B 기준 그룹 상세 구매 행").toHaveLength(1);
});
