// @vitest-environment node
/**
 * TC-fortune-calendar-060: 2027년에 산 그룹 상세는 2028년에도 축 부분과 2027년 요령이 같게 보인다.
 * 2028년 요령은 어느 응답에도 없다.
 * B 가 2027년에 산 연 그룹 상세를 2027-12-31 23:59:59 KST 에 기록하고 2028-01-01 00:00:00 KST 에 다시 본다.
 * 두 해 요령이 동료마다 다르다는 전제를 가장 먼저 단언한다. 같으면 픽스처가 틀린 것이라 거기서 멈춘다.
 * 2028 쪽 금지 목록은 요령 부분만 모으고 2027 요령은 같은 응답에 보이는 글이라 뺀다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 그룹 페이지 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.axis_score  uxkey:ux.fortune_calendar.07.axis_reading
 *   uxkey:ux.fortune_calendar.07.tips_area  uxkey:ux.fortune_calendar.07.tips_title  uxkey:ux.fortune_calendar.07.tips_intro
 *   uxkey:ux.fortune_calendar.07.work_tips  uxkey:ux.fortune_calendar.07.buy_button  uxkey:ux.fortune_calendar.07.past_years
 *   uxkey:ux.fortune_calendar.07.past_years_heading  uxkey:ux.fortune_calendar.07.past_year_item
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { workTipYearLine } from "@/server/fortune-calendar/year-content";
import { getGroupDeepView } from "@/server/groups/group-deep-view";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { stubFetchBlockExternal } from "../open-to-unlock/support/fetch-swap";
import { countKey, describeThrown, hrefOfKey, keyOf, textOfKey, textsOfKeyAll } from "./support/b11-deep-reading";
import { groupCalls } from "./support/b17-guarded-group";
import { groupForbiddenParts, partyOf, renderGroup, sessionOf, setupGroupWorld, textsInTipsArea } from "./support/b17-group-env";
import type { GroupWorld } from "./support/b17-group-env";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useSession } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.setConfig({ testTimeout: 240_000 });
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
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "axis_score"), registry: "uxkey:ux.fortune_calendar.07.axis_score" },
  { actual: fcKey("07", "axis_reading"), registry: "uxkey:ux.fortune_calendar.07.axis_reading" },
  { actual: fcKey("07", "tips_area"), registry: "uxkey:ux.fortune_calendar.07.tips_area" },
  { actual: fcKey("07", "tips_title"), registry: "uxkey:ux.fortune_calendar.07.tips_title" },
  { actual: fcKey("07", "tips_intro"), registry: "uxkey:ux.fortune_calendar.07.tips_intro" },
  { actual: fcKey("07", "work_tips"), registry: "uxkey:ux.fortune_calendar.07.work_tips" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
  { actual: fcKey("07", "past_years"), registry: "uxkey:ux.fortune_calendar.07.past_years" },
  { actual: fcKey("07", "past_years_heading"), registry: "uxkey:ux.fortune_calendar.07.past_years_heading" },
  { actual: fcKey("07", "past_year_item"), registry: "uxkey:ux.fortune_calendar.07.past_year_item" },
] as const;

const GROUP = "gfcaaaaaa2";
const AT_END_2027 = kstAt("2027-12-31", "23:59:59");
const AT_START_2028 = kstAt("2028-01-01", "00:00:00");
const TITLE_DEEP = GROUP_PAGE_MESSAGES_KO.deepTitle;
const TITLE_2027 = "2027년 같이 일하는 요령";
const TITLE_2028 = "2028년 같이 일하는 요령";

/** B 가 2027-03-01 에 사서 연 그룹 상세 구매다. */
const BOUGHT: readonly PurchaseRecord[] = [purchaseSeed("group-deep", "opened")];

function worldAt(now: Date): GroupWorld {
  return setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: BOUGHT, session: sessionOf("B"), now });
}

it("TC-fortune-calendar-060 2027년에 산 그룹 상세는 2028년에도 축 부분과 2027년 요령이 같게 보이고 2028년 요령은 어느 응답에도 없다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(
    { tips2027: GROUP_PAGE_MESSAGES_KO.tipsTitle(2027), tips2028: GROUP_PAGE_MESSAGES_KO.tipsTitle(2028) },
    { tips2027: TITLE_2027, tips2028: TITLE_2028 },
  );

  // 전제: 동료마다 두 해의 요령 문장이 다르다. 같으면 픽스처가 틀린 것이다.
  const viewerB = partyOf("B");
  for (const key of ["A", "C"] as const) {
    const peer = partyOf(key);
    const lines = await settle(() => [workTipYearLine(viewerB.person, peer.person, 2027), workTipYearLine(viewerB.person, peer.person, 2028)]);
    expect(lines.ok ? lines.value[0] : "던짐", `${key} 의 2027 요령 문장`).not.toBe("");
    expect(lines.ok ? lines.value[0] : "던짐", `${key} 의 2027 요령 문장과 2028 요령 문장`).not.toBe(lines.ok ? lines.value[1] : "던짐");
  }

  const built = await settle(() =>
    buildPeriodForbidden("2028 요령", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2028, tipsOnly: true, visibleTipYears: [2027] })),
  );
  expect(built.ok, `2028 요령 금지 조각이 하나 이상: ${built.ok ? "" : describeThrown(built.thrown)}`).toBe(true);
  if (!built.ok) return;
  const forbidden2028 = built.value;

  // 2027-12-31 23:59:59 KST 의 기록
  worldAt(AT_END_2027);
  const recorded = await renderGroup(sessionOf("B"), GROUP);
  expect(textOfKey(recorded.html, keyOf("07", "deep_title")), `기록 시점의 상세 제목 (렌더 던짐: ${describeThrown(recorded.thrown)})`).toBe(TITLE_DEEP);
  expect(textsOfKeyAll(recorded.html, keyOf("07", "tips_title")), "기록 시점의 요령 제목").toEqual([TITLE_2027]);
  const axisScores = textsOfKeyAll(recorded.html, keyOf("07", "axis_score"));
  const axisReadings = textsOfKeyAll(recorded.html, keyOf("07", "axis_reading"));
  const tips2027 = textsInTipsArea(recorded.html, TITLE_2027, "work_tips");
  expect(axisScores.length, "기록 시점의 축 점수 줄 수").toBe(8);
  expect(tips2027?.length ?? 0, "기록 시점의 2027 요령 줄 수").toBe(2);

  // 2028-01-01 00:00:00 KST 인자 없는 렌더
  worldAt(AT_START_2028);
  const view = await settle(() => getGroupDeepView({ groupId: GROUP, viewerResultId: "r-b", now: AT_START_2028, peerCount: 2 }));
  const deepView = view.ok ? view.value : null;
  expect(deepView?.kind, `2028 지금 상세 뷰 (${view.ok ? "" : describeThrown(view.thrown)})`).toBe("axes_open");
  expect(deepView?.kind === "axes_open" ? deepView.current : null, "2028 지금 요령 뷰").toEqual({ kind: "not_bought", year: 2028 });

  const fresh = await renderGroup(sessionOf("B"), GROUP);
  expect(countKey(fresh.html, keyOf("07", "deep_member")), "2028 렌더의 상세 동료 카드 수").toBe(2);
  expect(textsOfKeyAll(fresh.html, keyOf("07", "axis_score")), "2028 렌더의 축 점수 줄").toEqual(axisScores);
  expect(textsOfKeyAll(fresh.html, keyOf("07", "axis_reading")), "2028 렌더의 축별 풀이").toEqual(axisReadings);
  expect(textsOfKeyAll(fresh.html, keyOf("07", "tips_title")), "2028 렌더의 요령 제목").toEqual([TITLE_2028]);
  const tipsKeys2028 = [countKey(fresh.html, keyOf("07", "tips_intro")), countKey(fresh.html, keyOf("07", "buy_button")), countKey(fresh.html, keyOf("07", "work_tips"))];
  expect(tipsKeys2028, "2028 요령 부분의 소개·구매 버튼·요령 줄 수").toEqual([1, 1, 0]);
  expect(textOfKey(fresh.html, keyOf("07", "buy_button")), "2028 구매 버튼").toBe(periodDeepMessagesKo("group-deep", "2028", true).notBought.buyButton);
  expect(textOfKey(fresh.html, keyOf("07", "past_years_heading")), "지난해 목록 머리말").toBe(CANONICAL_GROUP_PAGE.pastHeading);
  expect(countKey(fresh.html, keyOf("07", "past_year_item")), "지난해 항목 수").toBe(1);
  expect(hrefOfKey(fresh.html, keyOf("07", "past_year_item")) ?? "", "지난해 항목 링크").toContain("year=2027");

  // 2028-01-01 00:00:00 KST ?year=2027 렌더
  worldAt(AT_START_2028);
  const past = await renderGroup(sessionOf("B"), GROUP, { searchParams: { year: "2027" } });
  expect(textsInTipsArea(past.html, TITLE_2027, "work_tips"), "?year=2027 렌더의 2027 요령 줄").toEqual(tips2027);

  // 2028 요령은 어느 응답에도 없다.
  const blocked = stubFetchBlockExternal();
  const violations: string[] = [];
  const leakTexts: { where: string; text: string }[] = [
    { where: "2028 인자 없는 렌더", text: fresh.html },
    { where: "2028 ?year=2027 렌더", text: past.html },
  ];
  let calls = 0;
  for (const probe of groupCalls({ groupId: GROUP, year: 2028, queryYear: 2027, viewerResultId: "r-b" }, sessionOf("B"))) {
    worldAt(AT_START_2028);
    useSession(sessionOf("B"));
    const outcome = await settle(probe.call);
    calls += 1;
    const where = `${probe.route}(${probe.label})`;
    leakTexts.push({ where, text: outcome.ok ? outcome.value.text : String(outcome.thrown) });
    if (probe.route === "fortune-calendar-open" && (!outcome.ok || outcome.value.status !== 404)) {
      violations.push(`${where}: 2028 열어보기가 404 가 아니다(${outcome.ok ? outcome.value.status : describeThrown(outcome.thrown)})`);
    }
    const tipYears = watch.loadGroupDeepBody.mock.calls.map((call) => call[0].year);
    if (tipYears.includes(2028)) violations.push(`${where}: loadGroupDeepBody 가 year 2028 로 불렸다`);
  }
  for (const entry of leakTexts) {
    const leaked = leakedIn(forbidden2028, entry.text);
    if (leaked.length > 0) violations.push(`${entry.where}: 2028 요령 조각 ${leaked.length}건`);
  }
  expect(blocked.blocked, "밖으로 나간 요청").toEqual([]);
  expect(calls, "돈 호출 수").toBe(12);
  expect(violations, "새거나 어긋난 경로").toEqual([]);
});
