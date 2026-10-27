// @vitest-environment node
/**
 * TC-fortune-calendar-075: 결제 확인 전에 그룹이 지워지거나 나간 뒤 확인된 그룹 상세는 산 멤버의 결과에서 열기 전 상태로 보이고
 * 열면 그때의 멤버로 만든 판이 보인다.
 * (가) B 가 G1 의 그룹 상세 결제를 시작하고 A 가 G1 을 지운 뒤 결제가 확인된다. (나) C 가 G2 의 결제를 시작하고 G2 에서 나간 뒤
 * D 가 G2 에 들어오고 결제가 확인된다. (다) 기준 시각을 2027-03-08 로 옮겨 다시 그리고 쿠키 없는 브라우저로도 그린다.
 * (라) (가)를 다시 만들어 열기 전에 환불 스크립트로 B 의 구매를 환불한 뒤 그린다.
 * 스텁 위에서는 남은 판이 없어 판이 안 보이는 쪽 단언이 저절로 통과한다.
 * 그래서 첫 단계에서 B 의 판이 deleted 로 생긴다는 확인과 열어본 뒤 B 기준 금지 조각이 보인다는 대조군을 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.kept_title  uxkey:ux.fortune_calendar.09.kept_group
 *   uxkey:ux.fortune_calendar.09.kept_notice  uxkey:ux.fortune_calendar.09.paid_notice  uxkey:ux.fortune_calendar.09.toc_item
 *   uxkey:ux.fortune_calendar.09.pre_open_notice  uxkey:ux.fortune_calendar.09.open_notice  uxkey:ux.fortune_calendar.09.open_button
 *   uxkey:ux.fortune_calendar.09.deep_member_label  uxkey:ux.fortune_calendar.09.axis_score  uxkey:ux.fortune_calendar.09.work_tips
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { periodReturnPath } from "@/server/fortune-calendar/products";
import { isCurrentMember } from "@/server/groups/viewer";
import { runRefund } from "@/server/refund/run-refund";

import { countingCanceller } from "./support/approval";
import { describeThrown, keyOf } from "./support/b11-deep-reading";
import { callGroupRoute, groupForbiddenParts, sessionOf } from "./support/b17-group-env";
import {
  KEPT_CANON,
  KEPT_OPEN_NOTICE,
  KEPT_PAID_NOTICE,
  KEPT_PRE_OPEN_NOTICE,
  KEPT_TOC,
  actualKeptMessages,
  confirmGroupDeep,
  keptAreasOf,
  keptRecord,
  openKept,
  renderResultOf,
  setupKeptWorld,
  startGroupDeep,
} from "./support/b21-kept";
import type { KeptArea } from "./support/b21-kept";
import { confirmViaAction, redirectOfRow, stubPortoneEnv } from "./support/b26-confirm-redirect";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useGroups, useNow, usePurchases, useSession } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.setConfig({ testTimeout: 120_000 });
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

// 결제 대행사 승인 조회(`fetchPayment`)를 대역으로 바꾼다(support/approval.ts 머리 주석).
const approval = vi.hoisted(() => ({ current: null as null | ReturnType<typeof import("./support/approval").countingApprovalModule> }));
vi.mock("@/lib/payment/portoneClient", async (importOriginal) => {
  const { countingApprovalModule } = await import("./support/approval");
  approval.current = countingApprovalModule({ ok: false, retryable: true });
  return { ...(await importOriginal<object>()), ...approval.current.overrides };
});

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
  vi.unstubAllEnvs();
});

const KEY_PAIRS = [
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "kept_title"), registry: "uxkey:ux.fortune_calendar.09.kept_title" },
  { actual: fcKey("09", "kept_group"), registry: "uxkey:ux.fortune_calendar.09.kept_group" },
  { actual: fcKey("09", "kept_notice"), registry: "uxkey:ux.fortune_calendar.09.kept_notice" },
  { actual: fcKey("09", "paid_notice"), registry: "uxkey:ux.fortune_calendar.09.paid_notice" },
  { actual: fcKey("09", "toc_item"), registry: "uxkey:ux.fortune_calendar.09.toc_item" },
  { actual: fcKey("09", "pre_open_notice"), registry: "uxkey:ux.fortune_calendar.09.pre_open_notice" },
  { actual: fcKey("09", "open_notice"), registry: "uxkey:ux.fortune_calendar.09.open_notice" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
] as const;

const G1 = GROUP_IDS.G1;
const G2 = GROUP_IDS.G2;
const START = kstAt("2027-03-01", "10:00:00");
const LATER = kstAt("2027-03-08", "12:00:00");

/** 열기 전 판의 읽을거리를 한 객체로 모은다. 판이 없으면 모두 비어 있다. */
function summaryOf(area: KeptArea | undefined) {
  return {
    title: area?.title ?? null,
    group: area?.group ?? null,
    notice: area?.notice ?? null,
    tocItems: area?.tocItems ?? [],
    preOpenNotice: area?.preOpenNotice ?? null,
    openNotice: area?.openNotice ?? null,
    beforeOpenButton: area?.beforeOpenButton ?? null,
    hasOpenButton: area?.keys.includes(keyOf("09", "open_button")) ?? false,
    scores: area?.scores ?? [],
    tips: area?.tips ?? [],
  };
}

function preOpenSummary(groupLine: string, notice: string) {
  return {
    title: KEPT_CANON.title,
    group: groupLine,
    notice,
    tocItems: [...KEPT_TOC],
    preOpenNotice: KEPT_PRE_OPEN_NOTICE,
    openNotice: KEPT_OPEN_NOTICE,
    beforeOpenButton: keyOf("09", "open_notice"),
    hasOpenButton: true,
    scores: [],
    tips: [],
  };
}

it("TC-fortune-calendar-075 결제 확인 전에 그룹이 지워지거나 나간 뒤 확인된 그룹 상세는 산 멤버의 결과에서 열기 전 상태로 보이고 열면 그때의 멤버로 만든 판이 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualKeptMessages(), KEPT_CANON);

  const forbiddenB =await settle(() => buildPeriodForbidden("B 기준 A·C 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027 })));
  const forbiddenCOverD = await settle(() =>
    buildPeriodForbidden("C 기준 D 그룹 상세", groupForbiddenParts({ viewer: "C", peers: ["D"], year: 2027, alsoVisible: [{ viewer: "C", peers: ["A", "B"] }] })),
  );
  expect(forbiddenB.ok, `B 기준 금지 목록 조각이 하나 이상: ${forbiddenB.ok ? "" : describeThrown(forbiddenB.thrown)}`).toBe(true);
  expect(forbiddenCOverD.ok, `C 기준 D 금지 목록 조각이 하나 이상: ${forbiddenCOverD.ok ? "" : describeThrown(forbiddenCOverD.thrown)}`).toBe(true);
  if (!forbiddenB.ok || !forbiddenCOverD.ok) return;

  // (가) 결제를 시작한 뒤 A 가 G1 을 지우고 결제가 확인된다.
  const world = setupKeptWorld(watch, {
    groups: [
      { groupId: G1, members: ["A", "B", "C"] },
      { groupId: G2, members: ["A", "B", "C"] },
    ],
    now: START,
  });
  const purchaseB = await startGroupDeep(world, "B", G1, START);
  expect(purchaseB, "(가) B 의 G1 결제 시작에서 받은 구매 id").not.toBe("");
  const deleted = await callGroupRoute("groups-delete", G1, sessionOf("A"));
  expect(deleted.status, `(가) A 의 G1 지우기 (던짐: ${deleted.thrown ?? "없음"})`).toBe(200);
  const panelsOfB = await world.groups.listKeptPanels("r-b");
  expect(panelsOfB.map((panel) => ({ purchaseId: panel.purchaseId, reason: panel.reason })), "(가) 지울 때 B 의 남은 판").toEqual([{ purchaseId: purchaseB, reason: "deleted" }]);
  expect((await world.groups.listKeptPeers(purchaseB)).map((peer) => peer.peerResultId), "(가) 판에 굳은 동료").toEqual(["r-a", "r-c"]);
  const beforeConfirm = await renderResultOf("B", "r-b");
  expect(keptAreasOf(beforeConfirm.html), "(가) 결제 확인 전 결과 페이지의 남은 판").toHaveLength(0);

  expect(await confirmGroupDeep(world, purchaseB, START), "(가) 결제 확인").toBe("settled");
  const stillMember = await settle(() => isCurrentMember(G1, "r-b", { groups: world.groups }));
  expect(stillMember.ok ? stillMember.value : describeThrown(stillMember.thrown), "(가) 확인 뒤 B 가 G1 의 지금 멤버인지").toBe(false);
  const returnPath = await settle(() =>
    periodReturnPath({ product: "group-deep", subjectId: G1, locale: "ko", periodKey: "2027", now: START, viewerResultId: "r-b", groupStillMember: false }),
  );
  expect(returnPath.ok ? returnPath.value : describeThrown(returnPath.thrown), "(가) 결제 복귀 주소").toBe(`/ko/result/r-b?paid=kept:${G1}:2027`);
  const rowB = await world.purchases.findById(purchaseB);
  expect(await redirectOfRow(rowB, START, world.groups), "(가) 같은 행의 periodConfirmRedirect 값").toBe(`/ko/result/r-b?paid=kept:${G1}:2027`);
  const paidRender = await renderResultOf("B", "r-b", { paid: `kept:${G1}:2027` });
  const paidAreas = keptAreasOf(paidRender.html);
  expect(paidAreas, `(가) 복귀 주소의 결과 페이지 남은 판 수 (렌더 던짐: ${describeThrown(paidRender.thrown)})`).toHaveLength(1);
  expect(summaryOf(paidAreas[0]), "(가) 복귀 주소의 열기 전 판").toEqual(preOpenSummary(KEPT_CANON.groupLineDeleted ?? "", KEPT_CANON.noticeDeleted ?? ""));
  expect({ paid: paidAreas[0]?.paid ?? null, after: paidAreas[0]?.paidAfterNotice ?? false }, "(가) 결제 확인 문구와 자리").toEqual({ paid: KEPT_PAID_NOTICE, after: true });

  const openedB = await openKept(G1, "B");
  expect(openedB.status, "(가) B 의 열어보기").toBe(200);
  expect((await world.purchases.findById(purchaseB))?.openedAt ?? null, "(가) 열어본 뒤 B 구매의 열람 시각").not.toBeNull();
  const afterOpenB = await renderResultOf("B", "r-b");
  const openedAreaB = keptAreasOf(afterOpenB.html)[0];
  expect(keptRecord(openedAreaB).labels, "(가) 열어본 뒤 동료 표시").toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel3]);
  expect(keptRecord(openedAreaB).scores, "(가) 열어본 뒤 축 점수 줄 수").toHaveLength(8);
  expect(leakedIn(forbiddenB.value, afterOpenB.html), "(가) 열어본 뒤 B 쿠키 화면에 B 기준 조각이 보인다").not.toEqual([]);
  const recordB = keptRecord(openedAreaB);

  // (가) 새 저장소에서 같은 차례(시작 → A 가 지움)를 다시 만들어 확인을 서버 액션 confirmPayment 로 한다.
  stubPortoneEnv();
  const redirectWorld = setupKeptWorld(watch, { groups: [{ groupId: G1, members: ["A", "B", "C"] }], now: START });
  try {
    const redirectPurchase = await startGroupDeep(redirectWorld, "B", G1, START);
    expect(redirectPurchase, "(가) 서버 액션용 B 의 G1 결제 시작에서 받은 구매 id").not.toBe("");
    await callGroupRoute("groups-delete", G1, sessionOf("A"));
    useSession(sessionOf("B"));
    const actions = await settle(() => import("@/app/actions"));
    expect(actions.ok, `(가) 서버 액션을 불러오지 못했다: ${actions.ok ? "" : describeThrown(actions.thrown)}`).toBe(true);
    if (!actions.ok) return;
    const confirmed = await confirmViaAction(actions.value, approval.current, { purchaseId: redirectPurchase, product: "group-deep", targetId: G1, at: START });
    const confirmedValue = confirmed.ok ? confirmed.value : describeThrown(confirmed.thrown);
    expect(
      {
        keys: typeof confirmedValue === "object" && confirmedValue !== null ? Object.keys(confirmedValue) : confirmedValue,
        redirectTo: typeof confirmedValue === "object" && confirmedValue !== null && "redirectTo" in confirmedValue ? (confirmedValue as { redirectTo: unknown }).redirectTo : undefined,
        fromRow: await redirectOfRow(await redirectWorld.purchases.findById(redirectPurchase), START, redirectWorld.groups),
      },
      "(가) 서버 액션 confirmPayment 반환값과 periodConfirmRedirect 값",
    ).toEqual({ keys: ["redirectTo"], redirectTo: `/ko/result/r-b?paid=kept:${G1}:2027`, fromRow: `/ko/result/r-b?paid=kept:${G1}:2027` });
  } finally {
    // setupKeptWorld 가 바꾼 전역 저장소를 (나) 이후 블록이 쓰는 기존 world 로 되돌린다.
    usePurchases(world.purchases);
    useGroups(world.groups);
    useNow(START);
    useSession(sessionOf());
  }

  // (나) C 가 시작하고 G2 에서 나가고 D 가 들어온 뒤 확인된다.
  const purchaseC = await startGroupDeep(world, "C", G2, START);
  expect(purchaseC, "(나) C 의 G2 결제 시작에서 받은 구매 id").not.toBe("");
  const left = await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect(left.status, `(나) C 의 G2 나가기 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  const joinedD = await world.groups.addMember({ groupId: G2, resultId: "r-d", requestId: "req-075-d", now: START });
  expect(joinedD.result, "(나) D 가 G2 에 들어옴").toBe("added");
  expect(await confirmGroupDeep(world, purchaseC, START), "(나) 결제 확인").toBe("settled");
  const panelsOfC = await world.groups.listKeptPanels("r-c");
  expect(panelsOfC.map((panel) => panel.reason), "(나) C 의 남은 판 까닭").toEqual(["left"]);
  const preOpenC = await renderResultOf("C", "r-c");
  expect(summaryOf(keptAreasOf(preOpenC.html)[0]), `(나) 열기 전 판 (렌더 던짐: ${describeThrown(preOpenC.thrown)})`).toEqual(
    preOpenSummary(KEPT_CANON.groupLineLeft ?? "", KEPT_CANON.noticeLeft ?? ""),
  );
  const openedC = await openKept(G2, "C");
  expect(openedC.status, "(나) C 의 열어보기").toBe(200);
  expect((await world.purchases.findById(purchaseC))?.openedAt ?? null, "(나) 열어본 뒤 C 구매의 열람 시각").not.toBeNull();
  const afterOpenC = await renderResultOf("C", "r-c");
  const openedAreaC = keptAreasOf(afterOpenC.html)[0];
  expect(keptRecord(openedAreaC).labels, "(나) 열어본 뒤 동료 표시").toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel2]);
  expect(leakedIn(forbiddenCOverD.value, afterOpenC.html), "(나) 열어본 뒤 C 쿠키 화면의 C 기준 D 조각").toEqual([]);
  const recordC = keptRecord(openedAreaC);

  // (다) 기준 시각을 옮겨도 같은 판이고 쿠키 없는 브라우저에는 판이 없다.
  useNow(LATER);
  for (const [who, resultId, record] of [["B", "r-b", recordB], ["C", "r-c", recordC]] as const) {
    const later = await renderResultOf(who, resultId);
    expect(keptRecord(keptAreasOf(later.html)[0]), `(다) ${who} 의 2027-03-08 렌더`).toEqual(record);
    const stranger = await renderResultOf(null, resultId);
    expect(keptAreasOf(stranger.html), `(다) 쿠키 없는 브라우저의 ${resultId} 결과 페이지 남은 판`).toHaveLength(0);
  }

  // (라) (가)를 다시 만들어 열기 전에 환불하면 판이 사라진다.
  const refundWorld = setupKeptWorld(watch, { groups: [{ groupId: G1, members: ["A", "B", "C"] }], now: START });
  const refundPurchase = await startGroupDeep(refundWorld, "B", G1, START);
  expect(refundPurchase, "(라) B 의 G1 결제 시작에서 받은 구매 id").not.toBe("");
  await callGroupRoute("groups-delete", G1, sessionOf("A"));
  expect(await confirmGroupDeep(refundWorld, refundPurchase, START), "(라) 결제 확인").toBe("settled");
  const canceller = countingCanceller();
  const refunded = await settle(() =>
    runRefund(
      { purchaseId: refundPurchase, inquiryAt: kstAt("2027-03-02", "10:00:00") },
      { store: refundWorld.purchases, canceller: canceller.canceller, clock: { now: () => kstAt("2027-03-02", "11:00:00") } },
    ),
  );
  expect(refunded.ok ? refunded.value.outcome : describeThrown(refunded.thrown), "(라) 환불 결과").toBe("refunded");
  const afterRefund = await renderResultOf("B", "r-b");
  expect(keptAreasOf(afterRefund.html), "(라) 환불 뒤 결과 페이지의 남은 판").toHaveLength(0);
  expect(leakedIn(forbiddenB.value, afterRefund.html), "(라) 환불 뒤 B 기준 금지 조각").toEqual([]);
});
