// @vitest-environment node
/**
 * TC-fortune-calendar-026: 올해 상세는 열기 전 상태를 거치고 열어보기와 환불 판정이 open-to-unlock 과 같다.
 * TC-fortune-calendar-016 의 동작을 `year-deep` 과 결과 페이지로 돈다. 화면은 03 이고 목차는 `YEAR_DEEP_SECTION_TITLES` 다.
 * 열기 전 렌더에는 `section_body` 가 없고 `yearDeepSections(a, 2026)` 조각도 없다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞추고 문구는 UXDR-0006 의 올해 상세 자리 문구와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.03.deep_title  uxkey:ux.fortune_calendar.03.toc_heading  uxkey:ux.fortune_calendar.03.toc
 *   uxkey:ux.fortune_calendar.03.toc_item  uxkey:ux.fortune_calendar.03.pre_open_notice
 *   uxkey:ux.fortune_calendar.03.anyone_opens_notice  uxkey:ux.fortune_calendar.03.open_button  uxkey:ux.fortune_calendar.03.section_body
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { YEAR_DEEP_SECTION_TITLES, yearDeepSections, yearFortune } from "@/server/fortune-calendar/year-content";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { runRefund } from "@/server/refund/run-refund";
import type { RefundRunResult } from "@/server/refund/run-refund";

import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { countingCanceller } from "./support/approval";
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
import {
  actualDeepMessages,
  countKey,
  deepAreaOf,
  describeThrown,
  keyOf,
  postOpen,
  previousSiblingKeyOf,
  textOfKey,
  textsInDeepArea,
  yearDeepCanon,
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

afterEach(resetFortuneCalendar);

const NOW = kstAt("2026-10-14", "12:00:00");
const OPEN_BODY = { product: "year-deep", subjectId: "r-x", periodKey: "2026" } as const;
const PERSON = PAIR_X.pair.a;
const CANON = yearDeepCanon(2026);

const KEY_PAIRS = [
  { actual: fcKey("03", "deep_title"), registry: "uxkey:ux.fortune_calendar.03.deep_title" },
  { actual: fcKey("03", "toc_heading"), registry: "uxkey:ux.fortune_calendar.03.toc_heading" },
  { actual: fcKey("03", "toc"), registry: "uxkey:ux.fortune_calendar.03.toc" },
  { actual: fcKey("03", "toc_item"), registry: "uxkey:ux.fortune_calendar.03.toc_item" },
  { actual: fcKey("03", "pre_open_notice"), registry: "uxkey:ux.fortune_calendar.03.pre_open_notice" },
  { actual: fcKey("03", "anyone_opens_notice"), registry: "uxkey:ux.fortune_calendar.03.anyone_opens_notice" },
  { actual: fcKey("03", "open_button"), registry: "uxkey:ux.fortune_calendar.03.open_button" },
  { actual: fcKey("03", "section_body"), registry: "uxkey:ux.fortune_calendar.03.section_body" },
] as const;

beforeEach(() => {
  useNow(NOW);
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(SESSION_O);
});

function rejectedReason(result: RefundRunResult): string | null {
  return result.outcome === "rejected" ? result.decision.reason : null;
}

it("TC-fortune-calendar-026 올해 상세는 열기 전 상태를 거치고 열어보기와 환불 판정이 open-to-unlock 과 같다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualDeepMessages("year-deep", "2026", true), CANON);

  const bought = purchaseSeed("year-deep", "preOpen");
  const store = createMemoryPurchaseStore([bought]);
  usePurchases(store);

  // 열기 전 렌더: 제목 목차 고지 순서이고 고지가 버튼 바로 앞 형제이며 목차는 섹션 제목과 같다.
  const page = await settleRender("result-page", { id: "r-x" });
  const area = deepAreaOf(page.html, "03", CANON.title);
  expect(area, `2026 올해 상세 자리 (렌더 던짐: ${describeThrown(page.thrown)})`).not.toBeNull();
  expect(area?.keys.filter((key) => key !== keyOf("03", "toc_item"))).toEqual([
    keyOf("03", "deep_title"),
    keyOf("03", "toc_heading"),
    keyOf("03", "toc"),
    keyOf("03", "pre_open_notice"),
    keyOf("03", "anyone_opens_notice"),
    keyOf("03", "open_button"),
  ]);
  expect(textsInDeepArea(page.html, "03", CANON.title, "toc_item"), "목차 항목").toEqual([...YEAR_DEEP_SECTION_TITLES]);
  expect(previousSiblingKeyOf(page.html, keyOf("03", "open_button"))).toBe(keyOf("03", "anyone_opens_notice"));
  expect(textOfKey(page.html, keyOf("03", "pre_open_notice"))).toBe(CANON.preOpenNotice);
  expect(textOfKey(page.html, keyOf("03", "anyone_opens_notice"))).toBe(CANON.openNotice);
  expect(countKey(page.html, keyOf("03", "section_body")), "열기 전 섹션 본문").toBe(0);

  const forbidden = await settle(() =>
    buildPeriodForbidden("2026 올해 상세", {
      prose: yearDeepSections(PERSON, 2026).map((section) => section.body),
      free: [yearFortune(PERSON, 2026)],
    }),
  );
  expect(forbidden.ok, `금지 목록을 만들지 못했다: ${forbidden.ok ? "" : describeThrown(forbidden.thrown)}`).toBe(true);
  if (forbidden.ok) expect(leakedIn(forbidden.value, page.html), "열기 전 본문 조각").toEqual([]);

  // 열어보기를 두 번 보낸다. 둘째 응답도 200 이고 열람 시각은 첫 값 그대로다.
  const first = await postOpen(OPEN_BODY);
  expect(first.status).toBe(200);
  expect(first.json).toMatchObject({ status: "opened" });
  expect(first.json).toHaveProperty("body");
  const openedAtFirst = store.snapshot(bought.id)?.openedAt ?? null;
  expect(openedAtFirst).not.toBeNull();
  const second = await postOpen(OPEN_BODY);
  expect(second.status).toBe(200);
  expect(store.snapshot(bought.id)?.openedAt).toEqual(openedAtFirst);

  // 연 구매의 환불은 열람함으로 거절되고 취소 요청이 나가지 않는다.
  const inquiryAt = kstAt("2026-03-04", "10:00:00");
  const runClock = { now: () => kstAt("2026-03-04", "11:00:00") };
  const openedCanceller = countingCanceller();
  const rejected = await settle(() => runRefund({ purchaseId: bought.id, inquiryAt }, { store, canceller: openedCanceller.canceller, clock: runClock }));
  expect(rejected.ok ? rejectedReason(rejected.value) : describeThrown(rejected.thrown)).toBe("opened");
  expect(openedCanceller.calls).toHaveLength(0);

  // 열지 않은 구매는 1,000원 전액 취소가 한 번 요청된다. 같은 기간 환불 안 된 행은 저장소 하나에 하나뿐이라 새 저장소에 둔다.
  const unopened = purchaseSeed("year-deep", "preOpen");
  const unopenedStore = createMemoryPurchaseStore([unopened]);
  const unopenedCanceller = countingCanceller();
  const refunded = await settle(() =>
    runRefund({ purchaseId: unopened.id, inquiryAt }, { store: unopenedStore, canceller: unopenedCanceller.canceller, clock: runClock }),
  );
  expect(refunded.ok ? refunded.value.outcome : describeThrown(refunded.thrown)).toBe("refunded");
  expect(unopenedCanceller.calls).toHaveLength(1);
  expect(unopenedCanceller.calls[0]).toMatchObject({ amount: 1000 });

  // 환불 처리 중 표시가 있는 열기 전 구매의 열어보기는 409 이고 본문이 없다.
  const claimed = purchaseSeed("year-deep", "preOpen", { refundClaimedAt: kstAt("2026-10-14", "11:00:00") });
  usePurchases(createMemoryPurchaseStore([claimed]));
  const blocked = await postOpen(OPEN_BODY);
  expect(blocked.status).toBe(409);
  expect(blocked.json).not.toHaveProperty("body");
});
