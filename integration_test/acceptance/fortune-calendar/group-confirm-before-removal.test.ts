// @vitest-environment node
/**
 * TC-fortune-calendar-068: 결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 구매가 확인되고 환불은 환불 스크립트 판정대로다.
 * 멤버 A(만든 사람)·B·C 그룹 G1 과 같은 멤버의 다른 그룹 G2 를 둔다. 취소 대역과 전역 `fetch` 감시를 건다.
 * G1 에서 B 가 결제를 시작하고 A 가 G1 을 지운 뒤 확인한다. G2 에서 C 가 시작하고 C 가 나간 뒤 확인한다.
 * 두 확인은 settled 이고 확인하는 동안 취소 요청과 밖으로 나간 요청이 0회다. 구매의 대상은 G1·G2 그대로다.
 * 두 구매에 결제 확인 뒤 1일 시각을 문의 접수 시각으로 넣어 환불 스크립트를 돌리면 구매마다 1,000원 전액 취소가 한 번씩 요청된다.
 * 스텁 위에서는 구매가 서지 않아 취소 요청이 없다는 단언이 저절로 통과한다.
 * 그래서 두 결제 시작이 구매 id 를 받는다는 확인과 확인 결과가 settled 라는 단언을 앞에 둔다.
 *
 * 이 시험은 Key 와 화면 문구를 쓰지 않는다. 결제 시작·확인과 환불 스크립트의 반환값만 본다.
 * 그룹 나가기·지우기 route 의 응답 문구는 UXDR-0007 정본(GROUP_PAGE_MESSAGES_KO)과 먼저 맞춘다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { runRefund } from "@/server/refund/run-refund";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countingCanceller } from "./support/approval";
import { describeThrown } from "./support/b11-deep-reading";
import { callGroupRoute, sessionOf } from "./support/b17-group-env";
import { confirmFor, setupGroupsWorld, startFor } from "./support/b22-group-flow";
import { kstAt } from "./support/dates";
import { GROUP_IDS } from "./support/groups";
import { expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { blockFetch } from "./support/stubs";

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
  vi.unstubAllGlobals();
  resetFortuneCalendar();
});

const G1 = GROUP_IDS.G1;
const G2 = GROUP_IDS.G2;
const START = kstAt("2027-03-01", "10:00:00");
const INQUIRY_AT = kstAt("2027-03-02", "10:00:00");

it("TC-fortune-calendar-068 결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 구매가 확인되고 환불은 환불 스크립트 판정대로다", async () => {
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

  const external = blockFetch();
  vi.stubGlobal("fetch", external.fn);
  const world = setupGroupsWorld(watch, {
    groups: [
      { groupId: G1, members: ["A", "B", "C"] },
      { groupId: G2, members: ["A", "B", "C"] },
    ],
    now: START,
  });

  // G1: B 가 시작하고 A 가 G1 을 지운 뒤 확인한다.
  const purchaseB = await startFor(world, "B", G1, START);
  expect(purchaseB, "B 의 G1 결제 시작에서 받은 구매 id").not.toBe("");
  const deleted = await callGroupRoute("groups-delete", G1, sessionOf("A"));
  expect(deleted.status, `A 의 G1 지우기 (던짐: ${deleted.thrown ?? "없음"})`).toBe(200);
  expect(await world.groups.findGroup(G1), "G1 을 지운 뒤 그룹 행").toBeNull();
  const confirmedB = await confirmFor(world, purchaseB, START);

  // G2: C 가 시작하고 C 가 나간 뒤 확인한다.
  const purchaseC = await startFor(world, "C", G2, START);
  expect(purchaseC, "C 의 G2 결제 시작에서 받은 구매 id").not.toBe("");
  const left = await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect(left.status, `C 의 G2 나가기 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  const confirmedC = await confirmFor(world, purchaseC, START);

  expect({ confirmedB, confirmedC }, "두 결제 확인 결과").toEqual({ confirmedB: "settled", confirmedC: "settled" });
  const rowB = await world.purchases.findById(purchaseB);
  const rowC = await world.purchases.findById(purchaseC);
  expect(
    { b: { subject: rowB?.subjectId ?? null, settled: rowB?.paymentConfirmedAt != null, refunded: rowB?.refundedAt ?? null }, c: { subject: rowC?.subjectId ?? null, settled: rowC?.paymentConfirmedAt != null, refunded: rowC?.refundedAt ?? null } },
    "두 구매 행",
  ).toEqual({ b: { subject: G1, settled: true, refunded: null }, c: { subject: G2, settled: true, refunded: null } });
  expect(external.urls, "확인하는 동안 밖으로 나간 요청").toEqual([]);

  // 환불 스크립트: 구매마다 1,000원 전액 취소가 한 번씩 요청된다.
  const runClock = { now: () => kstAt("2027-03-02", "11:00:00") };
  const cancels: { id: string; calls: unknown[]; outcome: string }[] = [];
  for (const id of [purchaseB, purchaseC]) {
    const canceller = countingCanceller();
    const run = await settle(() => runRefund({ purchaseId: id, inquiryAt: INQUIRY_AT }, { store: world.purchases, canceller: canceller.canceller, clock: runClock }));
    cancels.push({ id, calls: canceller.calls, outcome: run.ok ? run.value.outcome : describeThrown(run.thrown) });
  }
  expect(
    cancels.map((cancel) => ({ outcome: cancel.outcome, calls: cancel.calls.length })),
    "구매마다 환불 결과와 취소 요청 수",
  ).toEqual([
    { outcome: "refunded", calls: 1 },
    { outcome: "refunded", calls: 1 },
  ]);
  for (const cancel of cancels) expect(cancel.calls[0], `${cancel.id} 의 취소 금액`).toMatchObject({ amount: 1000 });
});
