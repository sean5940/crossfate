// @vitest-environment node
/**
 * TC-fortune-calendar-077: 결제 확인 뒤에 나간 멤버는 나간 때의 판을 자기 결과에서 보고 열지 않았으면 열기 전 상태를 본다.
 * (가) B 가 연 G1 의 그룹 상세를 두고 나간 뒤 D 가 G1 에 들어온다. B 의 결과 페이지는 나간 때의 동료 1·3 판을 기록과 같게 보이고 G1 주소는 들어오기 화면뿐이다.
 * (나) C 의 열기 전 G2 구매를 두고 C 가 나가면 열기 전 판이 보이고 열면 동료 1·2 가 보인다.
 * (다) 기준 시각을 2028-01-01 00:00:00 KST 로 옮겨 다시 그리면 같은 2027 판이고 쿠키 없는 브라우저에는 판이 없다.
 * (라) 환불된 구매는 나갈 때 굳히지 않거나 굳어도 보이지 않는다.
 * 스텁 위에서는 판이 없어 판이 안 보이는 쪽 단언이 저절로 통과한다.
 * 그래서 나가기 전 B 의 그룹 페이지가 동료 1·3 상세를 보인다는 대조군과 열어본 뒤 C 기준 금지 조각이 보인다는 대조군을 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.kept_group  uxkey:ux.fortune_calendar.09.toc_item
 *   uxkey:ux.fortune_calendar.09.open_button  uxkey:ux.fortune_calendar.09.buy_button  uxkey:ux.fortune_calendar.09.deep_member_label
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.07.deep_member_label  uxkey:ux.fortune_calendar.06.join_area
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { runRefund } from "@/server/refund/run-refund";

import { countingCanceller } from "./support/approval";
import { countKey, describeThrown, keyOf } from "./support/b11-deep-reading";
import { callGroupRoute, groupForbiddenParts, renderGroup, sessionOf } from "./support/b17-group-env";
import {
  KEPT_CANON,
  KEPT_OPEN_NOTICE,
  KEPT_PRE_OPEN_NOTICE,
  KEPT_TOC,
  actualKeptMessages,
  groupRecord,
  keptAreasOf,
  keptRecord,
  openKept,
  renderResultOf,
  setupKeptWorld,
} from "./support/b21-kept";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useNow } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";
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
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "kept_group"), registry: "uxkey:ux.fortune_calendar.09.kept_group" },
  { actual: fcKey("09", "toc_item"), registry: "uxkey:ux.fortune_calendar.09.toc_item" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("09", "buy_button"), registry: "uxkey:ux.fortune_calendar.09.buy_button" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("06", "join_area"), registry: "uxkey:ux.fortune_calendar.06.join_area" },
] as const;

const G1 = GROUP_IDS.G1;
const G2 = GROUP_IDS.G2;
const NOW = kstAt("2027-03-02", "12:00:00");
const NEW_YEAR_2028 = kstAt("2028-01-01", "00:00:00");
const TIPS_2027 = "2027년 같이 일하는 요령";

it("TC-fortune-calendar-077 결제 확인 뒤에 나간 멤버는 나간 때의 판을 자기 결과에서 보고 열지 않았으면 열기 전 상태를 본다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualKeptMessages(), KEPT_CANON);

  const forbiddenC =await settle(() => buildPeriodForbidden("C 기준 A·B 그룹 상세", groupForbiddenParts({ viewer: "C", peers: ["A", "B"], year: 2027 })));
  // 2028 요령 금지 목록은 결과 페이지를 보는 멤버 기준으로 따로 만든다.
  // 요령은 보는 멤버와 해에 따라 문장을 고르므로 B 의 2028 요령 문장이 C 의 2027 판에 정당하게 나올 수 있다.
  // 그래서 각자 자기 2027 판에 보이는 요령 문장은 금지 조각에서 뺀다(visibleTipYears).
  const forbiddenB2028 = await settle(() =>
    buildPeriodForbidden("B 기준 2028 요령", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2028, tipsOnly: true, visibleTipYears: [2027] })),
  );
  const forbiddenC2028 = await settle(() =>
    buildPeriodForbidden("C 기준 2028 요령", groupForbiddenParts({ viewer: "C", peers: ["A", "B"], year: 2028, tipsOnly: true, visibleTipYears: [2027] })),
  );
  expect(forbiddenC.ok, `C 기준 금지 목록 조각이 하나 이상: ${forbiddenC.ok ? "" : describeThrown(forbiddenC.thrown)}`).toBe(true);
  expect(forbiddenB2028.ok, `B 기준 2028 요령 금지 조각이 하나 이상: ${forbiddenB2028.ok ? "" : describeThrown(forbiddenB2028.thrown)}`).toBe(true);
  expect(forbiddenC2028.ok, `C 기준 2028 요령 금지 조각이 하나 이상: ${forbiddenC2028.ok ? "" : describeThrown(forbiddenC2028.thrown)}`).toBe(true);
  if (!forbiddenC.ok || !forbiddenB2028.ok || !forbiddenC2028.ok) return;

  // (가) 연 구매를 두고 B 가 나간 뒤 D 가 들어온다.
  const boughtB = purchaseSeed("group-deep", "opened", { subjectId: G1, viewerResultId: "r-b" });
  const boughtC = purchaseSeed("group-deep", "preOpen", { subjectId: G2, viewerResultId: "r-c" });
  const world = setupKeptWorld(watch, {
    groups: [
      { groupId: G1, members: ["A", "B", "C"] },
      { groupId: G2, members: ["A", "B", "C"] },
    ],
    now: NOW,
    purchases: [boughtB, boughtC],
  });
  const beforeLeave = await renderGroup(sessionOf("B"), G1);
  const recordB = groupRecord(beforeLeave.html, TIPS_2027);
  expect(recordB.labels, `(가) 나가기 전 B 의 상세 동료 표시 (렌더 던짐: ${describeThrown(beforeLeave.thrown)})`).toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel3]);
  expect(recordB.scores, "(가) 나가기 전 B 의 축 점수 줄 수").toHaveLength(8);

  const leftB = await callGroupRoute("groups-leave", G1, sessionOf("B"));
  expect(leftB.status, `(가) B 의 G1 나가기 (던짐: ${leftB.thrown ?? "없음"})`).toBe(200);
  expect((await world.groups.listKeptPanels("r-b")).map((panel) => panel.reason), "(가) 나갈 때 B 의 남은 판 까닭").toEqual(["left"]);
  const joinedD = await world.groups.addMember({ groupId: G1, resultId: "r-d", requestId: "req-077-d", now: NOW });
  expect(joinedD.result, "(가) D 가 G1 에 들어옴").toBe("added");

  const afterB = await renderResultOf("B", "r-b");
  const areasB = keptAreasOf(afterB.html);
  expect(areasB, `(가) B 의 결과 페이지 남은 판 수 (렌더 던짐: ${describeThrown(afterB.thrown)})`).toHaveLength(1);
  expect(areasB[0]?.group ?? null, "(가) 그룹 줄").toBe(KEPT_CANON.groupLineLeft);
  expect(keptRecord(areasB[0]), "(가) 나간 때의 판은 나가기 전 기록과 같다").toEqual(recordB);
  const joinAfterLeave = await renderGroup(sessionOf("B"), G1);
  expect({ join: countKey(joinAfterLeave.html, keyOf("06", "join_area")), page: countKey(joinAfterLeave.html, keyOf("07", "group_page")) }, "(가) 나간 B 의 G1 주소").toEqual({
    join: 1,
    page: 0,
  });

  // (나) C 의 열기 전 구매: 나가면 열기 전 판이 보이고 열면 동료 1·2 가 보인다.
  const leftC = await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect(leftC.status, `(나) C 의 G2 나가기 (던짐: ${leftC.thrown ?? "없음"})`).toBe(200);
  const preOpenC = await renderResultOf("C", "r-c");
  const preOpenArea = keptAreasOf(preOpenC.html)[0];
  expect(
    {
      toc: preOpenArea?.tocItems ?? [],
      pre: preOpenArea?.preOpenNotice ?? null,
      open: preOpenArea?.openNotice ?? null,
      button: preOpenArea?.keys.includes(keyOf("09", "open_button")) ?? false,
      scores: preOpenArea?.scores ?? [],
      tips: preOpenArea?.tips ?? [],
    },
    `(나) 나간 C 의 열기 전 판 (렌더 던짐: ${describeThrown(preOpenC.thrown)})`,
  ).toEqual({ toc: [...KEPT_TOC], pre: KEPT_PRE_OPEN_NOTICE, open: KEPT_OPEN_NOTICE, button: true, scores: [], tips: [] });
  const openedC = await openKept(G2, "C");
  expect(openedC.status, "(나) C 의 열어보기").toBe(200);
  expect((await world.purchases.findById(boughtC.id))?.openedAt ?? null, "(나) 열어본 뒤 C 구매의 열람 시각").not.toBeNull();
  const afterOpenC = await renderResultOf("C", "r-c");
  const recordC = keptRecord(keptAreasOf(afterOpenC.html)[0]);
  expect(recordC.labels, "(나) 열어본 뒤 동료 표시").toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel2]);
  expect(leakedIn(forbiddenC.value, afterOpenC.html), "(나) 열어본 뒤 C 쿠키 화면에 C 기준 조각이 보인다").not.toEqual([]);

  // (다) 2028-01-01 00:00:00 KST 로 옮겨 다시 그린다.
  useNow(NEW_YEAR_2028);
  for (const [who, resultId, record, forbidden2028] of [
    ["B", "r-b", recordB, forbiddenB2028.value],
    ["C", "r-c", recordC, forbiddenC2028.value],
  ] as const) {
    const later = await renderResultOf(who, resultId);
    const laterArea = keptAreasOf(later.html)[0];
    expect(keptRecord(laterArea), `(다) ${who} 의 2028 렌더는 같은 2027 판`).toEqual(record);
    expect(countKey(later.html, keyOf("09", "buy_button")), `(다) ${who} 의 2028 렌더 구매 버튼 수`).toBe(0);
    expect(leakedIn(forbidden2028, later.html), `(다) ${who} 의 2028 렌더에서 ${who} 기준 2028 요령 조각`).toEqual([]);
    const stranger = await renderResultOf(null, resultId);
    expect(keptAreasOf(stranger.html), `(다) 쿠키 없는 브라우저의 ${resultId} 결과 페이지 남은 판`).toHaveLength(0);
  }

  // (라) 환불된 구매: 나갈 때 굳히지 않은 경우와 열기 전에 환불 스크립트로 환불된 경우.
  useNow(NOW);
  const refundedSeed = purchaseSeed("group-deep", "refunded", { subjectId: G2, viewerResultId: "r-c" });
  const refundedWorld = setupKeptWorld(watch, { groups: [{ groupId: G2, members: ["A", "B", "C"] }], now: NOW, purchases: [refundedSeed] });
  const leftRefunded = await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect(leftRefunded.status, `(라) 환불된 구매를 가진 C 의 나가기 (던짐: ${leftRefunded.thrown ?? "없음"})`).toBe(200);
  expect(await refundedWorld.groups.listKeptPanels("r-c"), "(라) 나갈 때 환불된 구매는 굳히지 않는다").toEqual([]);
  const refundedRender = await renderResultOf("C", "r-c");
  expect(keptAreasOf(refundedRender.html), "(라) 환불된 구매 C 의 결과 페이지 남은 판").toHaveLength(0);
  expect(leakedIn(forbiddenC.value, refundedRender.html), "(라) 환불된 구매 C 의 결과 페이지 C 기준 조각").toEqual([]);

  const unopenedSeed = purchaseSeed("group-deep", "preOpen", { subjectId: G2, viewerResultId: "r-c" });
  const unopenedWorld = setupKeptWorld(watch, { groups: [{ groupId: G2, members: ["A", "B", "C"] }], now: NOW, purchases: [unopenedSeed] });
  await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect((await unopenedWorld.groups.listKeptPanels("r-c")).length, "(라) 열기 전 구매는 나갈 때 판이 굳는다").toBe(1);
  const canceller = countingCanceller();
  const refunded = await settle(() =>
    runRefund(
      { purchaseId: unopenedSeed.id, inquiryAt: kstAt("2027-03-02", "10:00:00") },
      { store: unopenedWorld.purchases, canceller: canceller.canceller, clock: { now: () => kstAt("2027-03-02", "11:00:00") } },
    ),
  );
  expect(refunded.ok ? refunded.value.outcome : describeThrown(refunded.thrown), "(라) 열기 전 구매 환불 결과").toBe("refunded");
  const unopenedRender = await renderResultOf("C", "r-c");
  expect(keptAreasOf(unopenedRender.html), "(라) 환불된 열기 전 구매 C 의 결과 페이지 남은 판").toHaveLength(0);
  expect(leakedIn(forbiddenC.value, unopenedRender.html), "(라) 환불된 열기 전 구매 C 의 결과 페이지 C 기준 조각").toEqual([]);
});
