// @vitest-environment node
/**
 * TC-fortune-calendar-067: 열지 않은 채 그룹이 지워진 상세는 산 멤버의 결과에서 열기 전 상태로 보이고 열면 지운 때의 판이 보인다.
 * 멤버 A(만든 사람)·B·C 그룹 G 와 B 의 열기 전 2027 그룹 상세 구매가 있다. A 가 지운 뒤 B 의 결과 페이지 남은 판은 열기 전 자리다.
 * B 가 열어보기를 보내면 지운 때의 동료 1·3 판이 보이고 쿠키 없는 브라우저는 판도 열어보기도 얻지 못한다.
 * 환불 스크립트는 열지 않은 구매를 전액 취소하고 그 뒤 판이 사라진다. 열기 전 판의 열어보기 버튼은 요청 본문 네 칸을 보낸다.
 * 스텁 위에서는 본문 조각이 없는 것이 저절로 통과한다.
 * 그래서 남은 판의 열기 전 자리와 B 기준 금지 조각이 하나 이상이라는 확인을 본문이 없다는 단언보다 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.toc_heading  uxkey:ux.fortune_calendar.09.toc
 *   uxkey:ux.fortune_calendar.09.toc_item  uxkey:ux.fortune_calendar.09.pre_open_notice  uxkey:ux.fortune_calendar.09.open_notice
 *   uxkey:ux.fortune_calendar.09.open_button  uxkey:ux.fortune_calendar.09.deep_member  uxkey:ux.fortune_calendar.09.axis_score
 *   uxkey:ux.fortune_calendar.09.work_tips  uxkey:ux.fortune_calendar.09.deep_member_label  uxkey:ux.fortune_calendar.09.kept_title
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { KeptDeepPanel } from "@/components/fortune-calendar/KeptDeepPanel";
import { GROUP_PAGE_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { resolveGroupDeepOpen } from "@/server/groups/group-deep-open";
import { runRefund } from "@/server/refund/run-refund";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { plus } from "../open-to-unlock/support/times";
import { React } from "../open-to-unlock/support/web-modules";
import { clickByKey } from "./support/b09-open-click";
import { areaTextByTitle } from "./support/render";
import { countKey, describeThrown, keyOf, postOpen, textOfKey, textsOfKeyAll } from "./support/b11-deep-reading";
import { GROUP_NOW, groupForbiddenParts, peerLabel, sessionOf } from "./support/b17-group-env";
import { deepRecordOf, deletedWorld, resultPageOf } from "./support/b20-kept";
import { countingCanceller } from "./support/approval";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { GROUP_CREATED_AT } from "./support/groups";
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
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "kept_title"), registry: "uxkey:ux.fortune_calendar.09.kept_title" },
  { actual: fcKey("09", "toc_heading"), registry: "uxkey:ux.fortune_calendar.09.toc_heading" },
  { actual: fcKey("09", "toc"), registry: "uxkey:ux.fortune_calendar.09.toc" },
  { actual: fcKey("09", "toc_item"), registry: "uxkey:ux.fortune_calendar.09.toc_item" },
  { actual: fcKey("09", "pre_open_notice"), registry: "uxkey:ux.fortune_calendar.09.pre_open_notice" },
  { actual: fcKey("09", "open_notice"), registry: "uxkey:ux.fortune_calendar.09.open_notice" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
] as const;

// UXDR-0008 의 남은 판 열기 전 문구와 목차 항목이다. 이 에픽이 바꾸는 칸은 ADR-0029 2.9 에 따라 운영 문구 상수에서 읽는다.
const GROUP_DEEP_2027 = periodDeepMessagesKo("group-deep", "2027", true);
const PRE_OPEN_NOTICE = GROUP_DEEP_2027.preOpen.preOpenNotice;
const OPEN_NOTICE = GROUP_DEEP_2027.preOpen.openNotice;
const TOC = [GROUP_DEEP_2027.notBought.contents[0], GROUP_DEEP_2027.notBought.contents[1], "같이 일하는 요령"] as const;
const KEPT_TITLE = KEPT_PANEL_MESSAGES_KO.title(2027);
const OPEN_BODY = { product: "group-deep", subjectId: "gfcaaaaaa2", periodKey: "2027", viewerResultId: "r-b" } as const;
const PRE_OPEN_ORDER = [
  keyOf("09", "toc_heading"),
  keyOf("09", "toc"),
  keyOf("09", "toc_item"),
  keyOf("09", "toc_item"),
  keyOf("09", "toc_item"),
  keyOf("09", "pre_open_notice"),
  keyOf("09", "open_notice"),
  keyOf("09", "open_button"),
];

/** 남은 판 안에서 열기 전 자리를 이루는 Key 만 문서 순서로 모은다. */
function preOpenKeysIn(html: string): string[] | null {
  const area = areaTextByTitle(html, { areaKey: keyOf("09", "kept_area"), titleKey: keyOf("09", "kept_title"), title: KEPT_TITLE });
  return area === null ? null : area.keys.filter((key) => PRE_OPEN_ORDER.includes(key));
}

it("TC-fortune-calendar-067 열지 않은 채 그룹이 지워진 상세는 산 멤버의 결과에서 열기 전 상태로 보이고 열면 지운 때의 판이 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(
    { title: KEPT_PANEL_MESSAGES_KO.title(2027), groupLine: KEPT_PANEL_MESSAGES_KO.groupLine(GROUP_CREATED_AT, "deleted"), memberLabel: KEPT_PANEL_MESSAGES_KO.memberLabel(1) },
    { title: KEPT_TITLE, groupLine: "2027년 2월 1일에 만든 그룹 · 지워진 그룹", memberLabel: "동료 1" },
  );

  const forbidden = await settle(() => buildPeriodForbidden("B 기준 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027 })));
  expect(forbidden.ok, `B 기준 금지 목록 조각이 하나 이상: ${forbidden.ok ? "" : describeThrown(forbidden.thrown)}`).toBe(true);
  if (!forbidden.ok) return;

  // 열기 전 구매를 둔 그룹이 지워진다.
  const kept = await deletedWorld(watch, { purchase: purchaseSeed("group-deep", "preOpen"), record: false });
  expect(kept.deleteReply.status, `A 의 지우기 (던짐: ${kept.deleteReply.thrown ?? "없음"})`).toBe(200);
  const cookieB = cookieHeaderOf(sessionOf("B"));

  const before = await resultPageOf(sessionOf("B"), "r-b");
  expect(preOpenKeysIn(before.html), `B 결과 페이지 남은 판의 열기 전 자리 (렌더 던짐: ${describeThrown(before.thrown)})`).toEqual(PRE_OPEN_ORDER);
  expect(textsOfKeyAll(before.html, keyOf("09", "toc_item")), "남은 판 목차 항목").toEqual([...TOC]);
  expect(textOfKey(before.html, keyOf("09", "pre_open_notice")), "남은 판 열기 전 안내 문구").toBe(PRE_OPEN_NOTICE);
  expect(textOfKey(before.html, keyOf("09", "open_notice")), "남은 판 열기 고지").toBe(OPEN_NOTICE);
  for (const element of ["deep_member", "axis_score", "work_tips"]) {
    expect(countKey(before.html, keyOf("09", element)), `열기 전 남은 판의 09.${element}`).toBe(0);
  }
  expect(leakedIn(forbidden.value, before.html), "열기 전 남은 판의 B 기준 금지 조각").toEqual([]);

  // B 가 열어보기를 보낸다.
  const opened = await postOpen(OPEN_BODY, cookieB);
  expect(opened.status, `B 의 열어보기 (본문: ${JSON.stringify(opened.json)})`).toBe(200);
  expect(kept.world.purchases.snapshot(kept.bought.id)?.openedAt ?? null, "열어보기 뒤 구매의 열람 시각").not.toBeNull();
  const access = await settle(() => resolveGroupDeepOpen({ groupId: kept.world.groupId, year: 2027, viewerResultId: "r-b" }, cookieB));
  expect(access.ok ? access.value.access : { thrown: describeThrown(access.thrown) }, "resolveGroupDeepOpen 의 열람 경로").toBe("kept");

  const peers = await kept.world.groups.listKeptPeers(kept.bought.id);
  const after = await resultPageOf(sessionOf("B"), "r-b");
  expect(deepRecordOf(after.html, "09"), "열어본 뒤 남은 판 글자가 지울 때 굳힌 내용과 같음").toEqual({
    labels: peers.map((peer) => peerLabel(peer.peerMemberNo)),
    axes: peers.flatMap((peer) => peer.content.axes.map((axis) => `${axis.label} · ${axis.score}점`)),
    readings: peers.flatMap((peer) => peer.content.axes.map((axis) => axis.reading)),
    tips: peers.map((peer) => peer.content.workTip),
  });
  expect(textsOfKeyAll(after.html, keyOf("09", "deep_member_label")), "열어본 뒤 남은 판 동료 표시").toEqual([peerLabel(1), peerLabel(3)]);

  // 쿠키 없는 브라우저는 판도 열어보기도 얻지 못한다.
  const anonymous = await resultPageOf(sessionOf(), "r-b");
  expect(countKey(anonymous.html, keyOf("09", "kept_area")), "쿠키 없는 r-b 결과 페이지의 09.kept_area").toBe(0);
  const anonymousOpen = await postOpen(OPEN_BODY);
  expect(anonymousOpen.status, "쿠키 없는 브라우저의 열어보기").toBe(403);

  // 같은 상태를 새 저장소에 다시 만들고 열기 전에 환불 스크립트를 돈다.
  const refundWorld = await deletedWorld(watch, { purchase: purchaseSeed("group-deep", "preOpen"), record: false });
  expect(refundWorld.deleteReply.status, `[환불] A 의 지우기 (던짐: ${refundWorld.deleteReply.thrown ?? "없음"})`).toBe(200);
  const paidAt = refundWorld.bought.paymentConfirmedAt ?? GROUP_NOW;
  const inquiryAt = plus(paidAt, { days: 2 });
  const canceller = countingCanceller();
  const refund = await settle(() =>
    runRefund({ purchaseId: refundWorld.bought.id, inquiryAt }, { store: refundWorld.world.purchases, canceller: canceller.canceller, clock: { now: () => plus(inquiryAt, { hours: 1 }) } }),
  );
  expect(refund.ok ? refund.value.outcome : describeThrown(refund.thrown), "열기 전 구매의 환불 결과").toBe("refunded");
  expect(canceller.calls, "전액 취소 요청").toHaveLength(1);
  expect(canceller.calls[0], "취소 요청 금액").toMatchObject({ amount: 1000 });
  const refunded = await resultPageOf(sessionOf("B"), "r-b");
  expect(countKey(refunded.html, keyOf("09", "kept_area")), "환불 뒤 B 결과 페이지의 09.kept_area").toBe(0);
  expect(leakedIn(forbidden.value, refunded.html), "환불 뒤 B 결과 페이지의 B 기준 금지 조각").toEqual([]);

  // 열기 전 판의 열어보기 버튼은 요청 본문 네 칸을 보낸다.
  const clicked = await clickByKey(
    React.createElement(KeptDeepPanel, {
      resultId: "r-b",
      panel: { purchaseId: kept.bought.id, groupId: OPEN_BODY.subjectId, groupCreatedAt: GROUP_CREATED_AT, year: 2027, reason: "deleted", state: { kind: "pre_open", toc: TOC } },
      messages: KEPT_PANEL_MESSAGES_KO,
      deepMessages: periodDeepMessagesKo("group-deep", "2027", false),
    }),
    keyOf("09", "open_button"),
  );
  expect(clicked.found, "열기 전 판의 09.open_button").toBe(true);
  expect(clicked.calls.map((call) => call.body), "열어보기 요청 본문").toEqual([OPEN_BODY]);
});
