// @vitest-environment node
/**
 * TC-fortune-calendar-064: 그룹 상세는 열기 전 상태를 거치고 열어보기·환불 판정이 open-to-unlock 과 같다.
 * 멤버 A·B·C 그룹 G 에서 B 의 2027 그룹 상세 결제가 막 확인된 구매(열기 전)를 둔다. 기준 시각은 2027-03-01 12:00:00 KST 다.
 * B 의 쿠키로 그린 상세 자리는 목차·열기 전 안내·열기 고지·열어보기 버튼 순서이고 본문 조각이 없다.
 * C 의 쿠키로 보낸 열어보기는 404 이고 B 구매의 열람 시각이 그대로다. B 의 열어보기는 200 이고 열람 시각이 생기며 동료 1·3 이 온다.
 * 환불 스크립트는 연 구매를 열람함으로 거절하고 열지 않은 구매는 1,000원 전액 취소를 한 번 요청한다.
 * 스텁 위에서는 상세 자리가 안 그려져 본문 조각이 없다는 단언이 저절로 통과한다.
 * 그래서 열기 전 자리의 순서·문구와 열어보기 상태를 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구 정본은 UXDR-0006 의 그룹 상세 열기 전 고지다.
 *   uxkey:ux.fortune_calendar.07.deep_title  uxkey:ux.fortune_calendar.07.toc_heading  uxkey:ux.fortune_calendar.07.toc
 *   uxkey:ux.fortune_calendar.07.toc_item  uxkey:ux.fortune_calendar.07.pre_open_notice  uxkey:ux.fortune_calendar.07.open_notice
 *   uxkey:ux.fortune_calendar.07.open_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { runRefund } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { countingCanceller } from "./support/approval";
import { countKey, deepAreaOf, describeThrown, keyOf, postOpen, previousSiblingKeyOf, textOfKey, textsInDeepArea } from "./support/b11-deep-reading";
import { groupForbiddenParts, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { membersOf } from "./support/b22-group-flow";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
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
  { actual: fcKey("07", "deep_title"), registry: "uxkey:ux.fortune_calendar.07.deep_title" },
  { actual: fcKey("07", "toc_heading"), registry: "uxkey:ux.fortune_calendar.07.toc_heading" },
  { actual: fcKey("07", "toc"), registry: "uxkey:ux.fortune_calendar.07.toc" },
  { actual: fcKey("07", "toc_item"), registry: "uxkey:ux.fortune_calendar.07.toc_item" },
  { actual: fcKey("07", "pre_open_notice"), registry: "uxkey:ux.fortune_calendar.07.pre_open_notice" },
  { actual: fcKey("07", "open_notice"), registry: "uxkey:ux.fortune_calendar.07.open_notice" },
  { actual: fcKey("07", "open_button"), registry: "uxkey:ux.fortune_calendar.07.open_button" },
] as const;

const NOW = kstAt("2027-03-01", "12:00:00");
// 이 에픽이 바꾸는 칸(제목·목차·열기 전 안내·열기 고지)은 ADR-0029 2.9 에 따라 운영 문구 상수에서 읽는다.
const GROUP_DEEP_2027 = periodDeepMessagesKo("group-deep", "2027", true);
const TITLE = GROUP_PAGE_MESSAGES_KO.deepTitle;
const GROUP_TOC = [GROUP_DEEP_2027.notBought.contents[0], GROUP_DEEP_2027.notBought.contents[1], "같이 일하는 요령"];
const PRE_OPEN_NOTICE = GROUP_DEEP_2027.preOpen.preOpenNotice;
const OPEN_NOTICE = GROUP_DEEP_2027.preOpen.openNotice;
const GROUP = "gfcaaaaaa2";

function rejectedReason(result: RefundRunResult): string | null {
  return result.outcome === "rejected" ? result.decision.reason : null;
}

it("TC-fortune-calendar-064 그룹 상세는 열기 전 상태를 거치고 열어보기·환불 판정이 open-to-unlock 과 같다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

  const forbiddenB = await settle(() => buildPeriodForbidden("B 기준 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027 })));
  expect(forbiddenB.ok, `B 기준 금지 목록 조각이 하나 이상: ${forbiddenB.ok ? "" : describeThrown(forbiddenB.thrown)}`).toBe(true);
  if (!forbiddenB.ok) return;

  // 열기 전 렌더: 제목 목차 고지 순서이고 고지가 버튼 바로 앞 형제이며 본문 조각이 없다.
  const bought = purchaseSeed("group-deep", "preOpen");
  const world = setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: [bought], session: sessionOf("B"), now: NOW });
  const page = await renderGroup(sessionOf("B"), world.groupId);
  const area = deepAreaOf(page.html, "07", TITLE);
  expect(area, `그룹 상세 자리 (렌더 던짐: ${describeThrown(page.thrown)})`).not.toBeNull();
  expect(area?.keys.filter((key) => key !== keyOf("07", "toc_item")) ?? [], "그룹 상세 자리의 요소 순서").toEqual([
    keyOf("07", "deep_title"),
    keyOf("07", "toc_heading"),
    keyOf("07", "toc"),
    keyOf("07", "pre_open_notice"),
    keyOf("07", "open_notice"),
    keyOf("07", "open_button"),
  ]);
  expect(textsInDeepArea(page.html, "07", TITLE, "toc_item"), "목차 항목").toEqual(GROUP_TOC);
  expect(previousSiblingKeyOf(page.html, keyOf("07", "open_button")), "열어보기 버튼 바로 앞 요소").toBe(keyOf("07", "open_notice"));
  expect(textOfKey(page.html, keyOf("07", "pre_open_notice")), "열기 전 안내").toBe(PRE_OPEN_NOTICE);
  expect(textOfKey(page.html, keyOf("07", "open_notice")), "열기 고지").toBe(OPEN_NOTICE);
  expect(countKey(page.html, keyOf("07", "anyone_opens_notice")), "누구나 연다는 고지 수").toBe(0);
  expect(leakedIn(forbiddenB.value, page.html), "열기 전 화면의 B 기준 금지 조각").toEqual([]);

  // 열어보기: C 의 쿠키는 404 이고 구매는 그대로, B 의 쿠키는 200 이고 열람 시각이 생긴다.
  const cookieB = cookieHeaderOf(sessionOf("B"));
  const cookieC = cookieHeaderOf(sessionOf("C"));
  const byC = await postOpen({ product: "group-deep", subjectId: GROUP, periodKey: "2027", viewerResultId: "r-c" }, cookieC);
  expect(byC.status, "C 의 열어보기").toBe(404);
  const afterC = await world.purchases.findById(bought.id);
  expect(afterC === null ? "조회 실패" : afterC.openedAt, "C 의 열어보기 뒤 B 구매의 열람 시각").toBeNull();
  const byB = await postOpen({ product: "group-deep", subjectId: GROUP, periodKey: "2027", viewerResultId: "r-b" }, cookieB);
  expect(byB.status, "B 의 열어보기").toBe(200);
  expect((await world.purchases.findById(bought.id))?.openedAt ?? null, "B 의 열어보기 뒤 열람 시각").not.toBeNull();
  expect(membersOf(byB.json), "B 의 열어보기 응답 동료 번호").toEqual([1, 3]);

  // 환불 스크립트: 연 구매는 열람함으로 거절되고 열지 않은 구매는 1,000원 전액 취소가 한 번 요청된다.
  const inquiryAt = kstAt("2027-03-02", "10:00:00");
  const runClock = { now: () => kstAt("2027-03-02", "11:00:00") };
  const openedCanceller = countingCanceller();
  const rejected = await settle(() => runRefund({ purchaseId: bought.id, inquiryAt }, { store: world.purchases, canceller: openedCanceller.canceller, clock: runClock }));
  expect(rejected.ok ? rejectedReason(rejected.value) : describeThrown(rejected.thrown), "연 구매의 환불 거절 까닭").toBe("opened");
  expect(openedCanceller.calls, "연 구매의 취소 요청").toHaveLength(0);

  const unopened = purchaseSeed("group-deep", "preOpen");
  const unopenedStore = createMemoryPurchaseStore([unopened]);
  const unopenedCanceller = countingCanceller();
  const refunded = await settle(() => runRefund({ purchaseId: unopened.id, inquiryAt }, { store: unopenedStore, canceller: unopenedCanceller.canceller, clock: runClock }));
  expect(refunded.ok ? refunded.value.outcome : describeThrown(refunded.thrown), "열지 않은 구매의 환불 결과").toBe("refunded");
  expect(unopenedCanceller.calls, "열지 않은 구매의 취소 요청").toHaveLength(1);
  expect(unopenedCanceller.calls[0], "열지 않은 구매의 취소 금액").toMatchObject({ amount: 1000 });
});
