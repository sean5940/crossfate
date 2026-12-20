// @vitest-environment node
/**
 * 해가 바뀐 뒤 새해 그룹 상세 구매 버튼은 멤버가 2명 이상인 그룹 페이지에만 보이는지 본다. TC-fortune-calendar-079.
 * 기준 시각은 2028-01-01 00:00:00 KST 이고 경우는 넷이다. 경우마다 저장소를 새로 만든다.
 *   (1) 멤버 A·B·C 그룹 G 에서 B 가 2027 그룹 상세를 사서 열었다. B 의 쿠키로 그룹 주소를 그린다.
 *   (2) 같은 구매 뒤 A·C 가 나가 B 혼자 남았다. B 의 쿠키로 그룹 주소를 그린다.
 *   (3) 그룹 G 가 지워지고 B 의 2027 판이 남았다. B 의 쿠키로 결과 페이지 r-b 를 그린다.
 *   (4) B 가 든 그룹 G1 이 있고 나간 그룹 G2 의 2027 판이 남았다. B 의 쿠키로 결과 페이지 r-b 를 그린다.
 * (3)·(4)의 AC-057·AC-069 상태는 이 문서가 위처럼 옮겨 쓴 것이다. 판은 동료 1·3 의 기록을 담는다.
 * 앞의 두 경우에서 버튼이 보인다는 사실(양성 대조)을 먼저 단언하고 뒤의 두 경우에서 버튼이 없음을 단언한다.
 *
 * Key 는 화면 명세 07·09 의 레지스트리와 먼저 맞춰 본다. 문구는 UXDR-0007·UXDR-0008 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.tips_area  uxkey:ux.fortune_calendar.07.tips_title
 *   uxkey:ux.fortune_calendar.07.buy_button  uxkey:ux.fortune_calendar.07.past_year_item  uxkey:ux.fortune_calendar.07.deep_area
 *   uxkey:ux.fortune_calendar.07.all_left_notice  uxkey:ux.fortune_calendar.07.solo_notice  uxkey:ux.fortune_calendar.07.invite_link
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.deep_member  uxkey:ux.fortune_calendar.09.axis_score
 *   uxkey:ux.fortune_calendar.09.work_tips
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import type { KeptPanelInput } from "@/server/groups/group-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { registryKey } from "./support/b07-page";
import { countKey, describeThrown, hrefOfKey, textsOfKeyAll } from "./support/b11-deep-reading";
import { ALL_PHASES, GROUP_ID, renderGroup, sessionOf, setupGroupWorld, textsInTipsArea } from "./support/b17-group-env";
import { kstAt } from "./support/dates";
import { GROUP_CREATED_AT, GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useCreator, useNow, usePersons, useReleased, useSession } from "./support/module-mocks";
import { purchaseSeed } from "./support/purchases";
import { isolatedCase, watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { creatorDouble } from "./support/stubs";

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
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "tips_area"), registry: "uxkey:ux.fortune_calendar.07.tips_area" },
  { actual: fcKey("07", "tips_title"), registry: "uxkey:ux.fortune_calendar.07.tips_title" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
  { actual: fcKey("07", "past_year_item"), registry: "uxkey:ux.fortune_calendar.07.past_year_item" },
  { actual: fcKey("07", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.07.all_left_notice" },
  { actual: fcKey("07", "solo_notice"), registry: "uxkey:ux.fortune_calendar.07.solo_notice" },
  { actual: fcKey("07", "invite_link"), registry: "uxkey:ux.fortune_calendar.07.invite_link" },
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
] as const;
const [DEEP_MEMBER, , TIPS_TITLE, BUY_BUTTON, PAST_YEAR_ITEM, ALL_LEFT_NOTICE, SOLO_NOTICE, INVITE_LINK, KEPT_AREA, KEPT_MEMBER, KEPT_AXIS, KEPT_TIPS] = KEY_PAIRS.map((pair) =>
  registryKey(pair.registry),
) as [string, string, string, string, string, string, string, string, string, string, string, string];

const NOW = kstAt("2028-01-01", "00:00:00");
const NEW_YEAR_BUY_BUTTON = periodDeepMessagesKo("group-deep", "2028", true).notBought.buyButton;
/** 「없어야 한다」 단언이 쓰는 글이다. 가격 꼬리(` · ` 뒤)를 뗀 「…구매하기」 앞부분이라 가격이 다르게 붙은 버튼도 잡는다. */
const NEW_YEAR_BUY_TEXT = NEW_YEAR_BUY_BUTTON.split(" · ")[0] as string;
const TITLE_2028 = "2028년 같이 일하는 요령";

/** 동료 1·3 이 판을 만든 때 남긴 기록이다. */
const PEER_1 = { memberNo: 1, axes: [{ id: "pace" as const, label: "일하는 속도", score: 75, reading: "빠르게 정리하는 쪽과 천천히 따져 보는 쪽이 부딪히기 쉬워요." }], workTip: "회의 전에 자료를 하루 먼저 공유하세요." };
const PEER_3 = { memberNo: 3, axes: [{ id: "communication" as const, label: "소통하는 방식", score: 60, reading: "말로 푸는 쪽과 글로 남기는 쪽이 엇갈리기 쉬워요." }], workTip: "결정은 글로 한 번 더 남겨 두세요." };

function keptPanel(purchase: PurchaseRecord, groupId: string, reason: "deleted" | "left"): KeptPanelInput {
  return {
    panel: { purchaseId: purchase.id, groupId, groupCreatedAt: GROUP_CREATED_AT, viewerResultId: "r-b", viewerMemberNo: 2, year: 2027, reason, keptAt: kstAt("2027-12-01", "10:00:00") },
    peers: [PEER_1, PEER_3].map((content) => ({ purchaseId: purchase.id, peerResultId: content.memberNo === 1 ? "r-a" : "r-c", peerMemberNo: content.memberNo, content })),
  };
}

const KEPT_AXIS_TEXTS = ["일하는 속도 · 75점", "소통하는 방식 · 60점"];

it("TC-fortune-calendar-079 해가 바뀐 뒤 새해 그룹 상세 구매 버튼은 멤버가 2명 이상인 그룹 페이지에만 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ tips2028: GROUP_PAGE_MESSAGES_KO.tipsTitle(2028) }, { tips2028: TITLE_2028 });
  expectMessagesEqual(
    { title: KEPT_PANEL_MESSAGES_KO.title(2027), deleted: KEPT_PANEL_MESSAGES_KO.groupLine(GROUP_CREATED_AT, "deleted"), left: KEPT_PANEL_MESSAGES_KO.groupLine(GROUP_CREATED_AT, "left") },
    { title: KEPT_PANEL_MESSAGES_KO.title(2027), deleted: "2027년 2월 1일에 만든 그룹 · 지워진 그룹", left: "2027년 2월 1일에 만든 그룹 · 내가 나온 그룹" },
  );

  const bought = purchaseSeed("group-deep", "opened");

  // (1) 멤버 셋 그룹: 축 부분과 지난해 항목이 있고 2028 요령 부분에 구매 버튼이 있다.
  setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: [bought], session: sessionOf("B"), now: NOW });
  const threeMembers = await renderGroup(sessionOf("B"), GROUP_ID);
  expect(
    {
      deepMembers: countKey(threeMembers.html, DEEP_MEMBER),
      pastYearHref: (hrefOfKey(threeMembers.html, PAST_YEAR_ITEM) ?? "").includes("year=2027"),
      tipsTitles: textsOfKeyAll(threeMembers.html, TIPS_TITLE),
      buyInTips2028: textsInTipsArea(threeMembers.html, TITLE_2028, "buy_button"),
      thrown: describeThrown(threeMembers.thrown),
    },
    "멤버 셋 그룹의 그룹 페이지",
  ).toEqual({ deepMembers: 2, pastYearHref: true, tipsTitles: [TITLE_2028], buyInTips2028: [NEW_YEAR_BUY_BUTTON], thrown: "null" });

  // (2) 혼자 남은 그룹: 동료가 모두 떠났다는 문구와 초대 링크가 있고 구매 버튼은 없다.
  setupGroupWorld(watch, { members: ["B"], creator: "B", purchases: [bought], session: sessionOf("B"), now: NOW });
  const alone = await renderGroup(sessionOf("B"), GROUP_ID);
  expect(
    {
      allLeft: countKey(alone.html, ALL_LEFT_NOTICE),
      solo: countKey(alone.html, SOLO_NOTICE),
      invite: countKey(alone.html, INVITE_LINK),
      buyButtons: countKey(alone.html, BUY_BUTTON),
      thrown: describeThrown(alone.thrown),
    },
    "혼자 남은 그룹의 그룹 페이지",
  ).toEqual({ allLeft: 1, solo: 1, invite: 1, buyButtons: 0, thrown: "null" });

  // (3) 지워진 그룹의 남은 판: 동료 1·3 의 기록이 같고 새해 구매 버튼이 없다.
  const deletedPurchase = purchaseSeed("group-deep", "opened", { subjectId: GROUP_IDS.G });
  isolatedCase(watch, { purchases: [deletedPurchase], kept: [keptPanel(deletedPurchase, GROUP_IDS.G, "deleted")] });
  useNow(NOW);
  useReleased(ALL_PHASES);
  useSession(sessionOf("B"));
  usePersons(groupPersonSource());
  useCreator(creatorDouble().creator);
  const keptDeleted = await renderGroup(sessionOf("B"), "r-b", { name: "result-page" });
  expect(
    {
      areas: countKey(keptDeleted.html, KEPT_AREA),
      members: countKey(keptDeleted.html, KEPT_MEMBER),
      axes: textsOfKeyAll(keptDeleted.html, KEPT_AXIS),
      tips: textsOfKeyAll(keptDeleted.html, KEPT_TIPS),
      newYearBuy: keptDeleted.html.includes(NEW_YEAR_BUY_TEXT),
      thrown: describeThrown(keptDeleted.thrown),
    },
    "지워진 그룹의 남은 판이 있는 결과 페이지",
  ).toEqual({ areas: 1, members: 2, axes: KEPT_AXIS_TEXTS, tips: [PEER_1.workTip, PEER_3.workTip], newYearBuy: false, thrown: "null" });

  // (4) 든 그룹이 있고 나간 그룹의 판이 남은 결과 페이지: 2027 판이 보이고 새해 구매 버튼이 없다.
  const leftPurchase = purchaseSeed("group-deep", "opened", { subjectId: GROUP_IDS.G2 });
  setupGroupWorld(watch, { members: ["A", "B"], groupId: GROUP_IDS.G1, purchases: [leftPurchase], kept: [keptPanel(leftPurchase, GROUP_IDS.G2, "left")], session: sessionOf("B"), now: NOW });
  const keptLeft = await renderGroup(sessionOf("B"), "r-b", { name: "result-page" });
  expect(
    {
      areas: countKey(keptLeft.html, KEPT_AREA),
      members: countKey(keptLeft.html, KEPT_MEMBER),
      axes: textsOfKeyAll(keptLeft.html, KEPT_AXIS),
      newYearBuy: keptLeft.html.includes(NEW_YEAR_BUY_TEXT),
      thrown: describeThrown(keptLeft.thrown),
    },
    "든 그룹이 있고 나간 그룹의 판이 남은 결과 페이지",
  ).toEqual({ areas: 1, members: 2, axes: KEPT_AXIS_TEXTS, newYearBuy: false, thrown: "null" });
});
