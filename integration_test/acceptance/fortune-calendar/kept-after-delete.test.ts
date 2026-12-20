// @vitest-environment node
/**
 * TC-fortune-calendar-065: 지운 그룹의 상세를 산 멤버는 자기 한국어 결과 페이지에서 지운 때의 내용을 보고 환불되면 사라진다.
 * 멤버 A(만든 사람)·B·C 그룹 G 와 B 의 2027 그룹 상세 구매가 있다. 지우기 전 B 의 그룹 페이지에서 동료 1·3 상세 글자를 기록한다.
 * A 가 지운 뒤 B 의 결과 페이지 09.kept_area 가 기록과 같은 글자를 보이고 쿠키 없는 브라우저와 C 의 결과 페이지에는 없다.
 * 공유 이미지를 만드는 동안 남은 판 읽기는 0회이고 환불 시각이 생기면 판이 사라진다.
 * 스텁 위에서는 남은 판이 없는 것이 저절로 통과한다.
 * 그래서 지우기 전 B 가 상세 글자를 기록하는 대조군을 가장 먼저 단언한다.
 * 남은 판 읽기 감시와 기록 글자는 경우마다 새 저장소에서 센다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.kept_title  uxkey:ux.fortune_calendar.09.kept_group
 *   uxkey:ux.fortune_calendar.09.deep_member  uxkey:ux.fortune_calendar.09.deep_member_label  uxkey:ux.fortune_calendar.07.buy_button
 *   uxkey:ux.fortune_calendar.07.no_group_notice  uxkey:ux.fortune_calendar.07.deep_member_label  uxkey:ux.fortune_calendar.07.axis_score
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textOfKey, textsOfKeyAll } from "./support/b11-deep-reading";
import { peerLabel, renderGroup, sessionOf } from "./support/b17-group-env";
import { deepRecordOf, deletedWorld, opengraphOf, recordedIn, resultPageOf } from "./support/b20-kept";
import type { DeepRecord } from "./support/b20-kept";
import { kstAt } from "./support/dates";
import { GROUP_CREATED_AT } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePurchases } from "./support/module-mocks";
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
  { actual: fcKey("09", "kept_title"), registry: "uxkey:ux.fortune_calendar.09.kept_title" },
  { actual: fcKey("09", "kept_group"), registry: "uxkey:ux.fortune_calendar.09.kept_group" },
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
  { actual: fcKey("07", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.07.no_group_notice" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("07", "axis_score"), registry: "uxkey:ux.fortune_calendar.07.axis_score" },
] as const;

const NO_GROUP = "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.";
const EMPTY_RECORD: DeepRecord = { labels: [], axes: [], readings: [], tips: [] };

it("TC-fortune-calendar-065 지운 그룹의 상세를 산 멤버는 자기 한국어 결과 페이지에서 지운 때의 내용을 보고 환불되면 사라진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(
    {
      title: KEPT_PANEL_MESSAGES_KO.title(2027),
      groupLine: KEPT_PANEL_MESSAGES_KO.groupLine(GROUP_CREATED_AT, "deleted"),
      reasonNotice: KEPT_PANEL_MESSAGES_KO.reasonNotice("deleted"),
      memberLabel: KEPT_PANEL_MESSAGES_KO.memberLabel(3),
    },
    {
      title: KEPT_PANEL_MESSAGES_KO.title(2027),
      groupLine: "2027년 2월 1일에 만든 그룹 · 지워진 그룹",
      reasonNotice: KEPT_PANEL_MESSAGES_KO.reasonNotice("deleted"),
      memberLabel: "동료 3",
    },
  );

  const kept = await deletedWorld(watch, { record: true });
  const record = kept.recorded ?? EMPTY_RECORD;

  // 대조군: 지우기 전 B 의 그룹 페이지는 동료 1·3 의 상세 글자를 보인다.
  expect(record.labels, "지우기 전 B 의 상세 동료 표시").toEqual([peerLabel(1), peerLabel(3)]);
  expect(record.axes.length > 0 && record.readings.length > 0 && record.tips.length > 0, "지우기 전 B 가 기록한 축 줄·풀이·요령").toBe(true);

  expect(kept.deleteReply.status, `A 의 지우기 (던짐: ${kept.deleteReply.thrown ?? "없음"})`).toBe(200);
  const { groups } = kept.world;
  const panels = await groups.listKeptPanels("r-b");
  expect(
    panels.map((panel) => ({ year: panel.year, reason: panel.reason, viewerMemberNo: panel.viewerMemberNo })),
    "B 의 남은 판",
  ).toEqual([{ year: 2027, reason: "deleted", viewerMemberNo: 2 }]);
  const peers = await groups.listKeptPeers(kept.bought.id);
  expect(
    peers.map((peer) => ({ peerResultId: peer.peerResultId, peerMemberNo: peer.peerMemberNo })),
    "남은 판의 동료 행",
  ).toEqual([
    { peerResultId: "r-a", peerMemberNo: 1 },
    { peerResultId: "r-c", peerMemberNo: 3 },
  ]);

  // B 의 쿠키로 자기 결과 페이지를 그린다.
  const forB = await resultPageOf(sessionOf("B"), "r-b");
  expect(countKey(forB.html, keyOf("09", "kept_area")), `B 결과 페이지의 09.kept_area (렌더 던짐: ${describeThrown(forB.thrown)})`).toBe(1);
  expect(textOfKey(forB.html, keyOf("09", "kept_title")), "남은 판 제목").toBe(KEPT_PANEL_MESSAGES_KO.title(2027));
  expect(textOfKey(forB.html, keyOf("09", "kept_group")), "남은 판 그룹 줄").toBe("2027년 2월 1일에 만든 그룹 · 지워진 그룹");
  expect(textsOfKeyAll(forB.html, keyOf("09", "deep_member_label")), "남은 판 동료 표시").toEqual([peerLabel(1), peerLabel(3)]);
  expect(deepRecordOf(forB.html, "09"), "남은 판의 축 줄·풀이·요령이 지우기 전 기록과 같음").toEqual(record);
  expect(countKey(forB.html, keyOf("07", "buy_button")), "남은 판 안 구매 버튼").toBe(0);
  expect(forB.html.includes(`/group/${kept.world.groupId}`), "남은 판 안 그룹 주소 링크").toBe(false);

  // 쿠키 없는 브라우저와 C 의 결과 페이지에는 남은 판도 기록 글자도 없다.
  const anonymous = await resultPageOf(sessionOf(), "r-b");
  expect(countKey(anonymous.html, keyOf("09", "kept_area")), "쿠키 없는 r-b 결과 페이지의 09.kept_area").toBe(0);
  expect(recordedIn(record, anonymous.html), "쿠키 없는 r-b 결과 페이지의 기록 글자").toEqual([]);
  const forC = await resultPageOf(sessionOf("C"), "r-c");
  expect(countKey(forC.html, keyOf("09", "kept_area")), "C 의 r-c 결과 페이지의 09.kept_area").toBe(0);
  expect(recordedIn(record, forC.html), "C 의 r-c 결과 페이지의 기록 글자").toEqual([]);

  // 지운 그룹 주소는 그룹 없음 문구뿐이다.
  const address = await renderGroup(sessionOf("B"), kept.world.groupId);
  expect(textsOfKeyAll(address.html, keyOf("07", "no_group_notice")), `B 의 그룹 주소 (렌더 던짐: ${describeThrown(address.thrown)})`).toEqual([NO_GROUP]);

  // 공유 이미지를 만드는 동안 남은 판을 읽지 않는다.
  watch.reset();
  await opengraphOf("r-b");
  expect(watch.getKeptDeepPanels.mock.calls, "opengraph 이미지 요청 동안 getKeptDeepPanels 호출").toHaveLength(0);

  // 환불 시각이 생기면 판이 사라진다.
  // 연 구매는 저장소 공개 메서드로 환불할 수 없다(claimRefund 가 "opened" 를 낸다). 그래서 지금 행을 복사해 환불 시각만 넣은
  // 새 구매 저장소로 갈아끼운다. 그룹 저장소(남은 판)는 그대로 둔다.
  const current = kept.world.purchases.snapshot(kept.bought.id);
  expect(current, "환불 시각을 넣기 전 B 의 구매 행").not.toBeNull();
  if (current === null) return;
  usePurchases(
    createMemoryPurchaseStore([{ ...current, refundedAt: kstAt("2027-03-03", "10:00:00"), refundInquiryAt: kstAt("2027-03-03", "09:00:00") }]),
  );
  const refunded = await resultPageOf(sessionOf("B"), "r-b");
  expect(countKey(refunded.html, keyOf("09", "kept_area")), "환불 뒤 B 결과 페이지의 09.kept_area").toBe(0);
  expect(recordedIn(record, refunded.html), "환불 뒤 B 결과 페이지의 기록 글자").toEqual([]);
});
