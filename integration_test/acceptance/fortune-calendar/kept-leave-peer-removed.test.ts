// @vitest-environment node
/**
 * TC-fortune-calendar-076: 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다.
 * 전제는 TC-fortune-calendar-075 (나)의 상태다. C 가 G2 의 그룹 상세 결제를 시작하고 나간 뒤 D 가 들어오고 결제가 확인되어 C 가 열었다.
 * B 가 G2 에서 나가면 C 의 판은 동료 1(A)만 남고 C 와 B 의 축 줄·풀이·요령 기록 문자열이 결과 페이지와 opengraph 응답에서 사라진다.
 * 이어서 A 의 결과를 지우면 C 와 A 의 문자열도 사라지고 동료가 모두 떠났다는 문구가 나온다. opengraph 요청은 판 읽기를 부르지 않는다.
 * 스텁 위에서는 판이 없어 문자열이 없는 쪽 단언이 저절로 통과한다.
 * 그래서 B 가 나가기 전후로 C 와 A 의 상세가 기록과 같다는 대조군과 지워질 문자열이 비어 있지 않다는 확인을 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.deep_member_label  uxkey:ux.fortune_calendar.09.axis_score
 *   uxkey:ux.fortune_calendar.09.axis_reading  uxkey:ux.fortune_calendar.09.work_tips  uxkey:ux.fortune_calendar.09.all_left_notice
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { describeThrown } from "./support/b11-deep-reading";
import { callGroupRoute, sessionOf } from "./support/b17-group-env";
import {
  KEPT_CANON,
  actualKeptMessages,
  callResultOpengraph,
  confirmGroupDeep,
  keptAreasOf,
  keptRecord,
  openKept,
  peerSlice,
  recordFragments,
  renderResultOf,
  setupKeptWorld,
  startGroupDeep,
} from "./support/b21-kept";
import { kstAt } from "./support/dates";
import { leakedIn } from "./support/forbidden";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePersons } from "./support/module-mocks";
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
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "axis_reading"), registry: "uxkey:ux.fortune_calendar.09.axis_reading" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
  { actual: fcKey("09", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.09.all_left_notice" },
] as const;

const G2 = GROUP_IDS.G2;
const START = kstAt("2027-03-01", "10:00:00");

it("TC-fortune-calendar-076 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualKeptMessages(), KEPT_CANON);

  // 전제: 075 (나)의 상태. C 가 시작하고 나간 뒤 D 가 들어오고 확인되어 C 가 열었다.
  const world = setupKeptWorld(watch, { groups: [{ groupId: G2, members: ["A", "B", "C"] }], now: START });
  const purchaseC = await startGroupDeep(world, "C", G2, START);
  expect(purchaseC, "C 의 G2 결제 시작에서 받은 구매 id").not.toBe("");
  const left = await callGroupRoute("groups-leave", G2, sessionOf("C"));
  expect(left.status, `C 의 G2 나가기 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  const joinedD = await world.groups.addMember({ groupId: G2, resultId: "r-d", requestId: "req-076-d", now: START });
  expect(joinedD.result, "D 가 G2 에 들어옴").toBe("added");
  expect(await confirmGroupDeep(world, purchaseC, START), "결제 확인").toBe("settled");
  const opened = await openKept(G2, "C");
  expect(opened.status, "C 의 열어보기").toBe(200);

  const recorded = await renderResultOf("C", "r-c");
  const recordC = keptRecord(keptAreasOf(recorded.html)[0]);
  expect(recordC.labels, `기록 시점의 동료 표시 (렌더 던짐: ${describeThrown(recorded.thrown)})`).toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel2]);
  const withA = peerSlice(recordC, 0);
  const withB = peerSlice(recordC, 1);
  expect(recordFragments(withA).length, "C 와 A 기록 문자열 수").toBe(9);
  expect(recordFragments(withB).length, "C 와 B 기록 문자열 수").toBe(9);
  // 풀이 문장이 A 쪽에도 똑같이 나오면 B 가 빠진 뒤에도 남을 수 있어 A 쪽에 없는 문자열만 B 몫으로 센다.
  const onlyB = recordFragments(withB).filter((text) => !recordFragments(withA).includes(text));
  expect(onlyB.length, "C 와 B 기록 가운데 A 쪽에 없는 문자열 수").toBeGreaterThan(0);

  // B 가 나간다.
  const leftB = await callGroupRoute("groups-leave", G2, sessionOf("B"));
  expect(leftB.status, `B 의 G2 나가기 (던짐: ${leftB.thrown ?? "없음"})`).toBe(200);
  expect((await world.groups.listKeptPeers(purchaseC)).map((peer) => peer.peerResultId), "B 가 나간 뒤 C 판의 동료").toEqual(["r-a"]);
  const afterB = await renderResultOf("C", "r-c");
  // 결과 페이지는 남은 판을 읽어야 그린다. opengraph 요청 동안의 호출만 세도록 그 바로 앞에서 감시 수를 비운다.
  watch.reset();
  const ogAfterB = await callResultOpengraph("C", "r-c");
  expect(keptRecord(keptAreasOf(afterB.html)[0]), "B 가 나간 뒤 C 판(대조군: C 와 A 상세는 기록과 같다)").toEqual(withA);
  expect(leakedIn(onlyB, afterB.html), "B 가 나간 뒤 결과 페이지의 C 와 B 기록 문자열").toEqual([]);
  expect(leakedIn(onlyB, ogAfterB.text), `B 가 나간 뒤 opengraph 응답의 C 와 B 기록 문자열 (던짐: ${ogAfterB.thrown ?? "없음"})`).toEqual([]);
  expect(watch.counts().getKeptDeepPanels, "opengraph 요청 동안 남은 판 읽기 호출 수").toBe(0);

  // A 의 결과를 지운다.
  usePersons(groupPersonSource({ missing: ["r-a"] }));
  const removed = await settle(() => onResultDeleted("r-a", { groups: world.groups }));
  expect(removed.ok, `A 의 결과 지우기 훅 (던짐: ${removed.ok ? "없음" : describeThrown(removed.thrown)})`).toBe(true);
  const afterA = await renderResultOf("C", "r-c");
  watch.reset();
  const ogAfterA = await callResultOpengraph("C", "r-c");
  const areaAfterA = keptAreasOf(afterA.html)[0];
  expect(areaAfterA?.allLeft ?? [], "A 를 지운 뒤 판의 동료가 모두 떠났다는 문구").toEqual([KEPT_CANON.allLeft]);
  expect(keptRecord(areaAfterA), "A 를 지운 뒤 판의 동료 카드").toEqual({ labels: [], scores: [], readings: [], tips: [] });
  expect(leakedIn(recordFragments(withA), afterA.html), "A 를 지운 뒤 결과 페이지의 C 와 A 기록 문자열").toEqual([]);
  expect(leakedIn([...recordFragments(withA), ...recordFragments(withB)], ogAfterA.text), `A 를 지운 뒤 opengraph 응답의 기록 문자열 (던짐: ${ogAfterA.thrown ?? "없음"})`).toEqual([]);
  expect(watch.counts().getKeptDeepPanels, "A 를 지운 뒤 opengraph 요청 동안 남은 판 읽기 호출 수").toBe(0);
});
