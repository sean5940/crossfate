// @vitest-environment node
/**
 * TC-fortune-calendar-078: 결제 확인 뒤에 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다.
 * 전제는 TC-fortune-calendar-077 (가)의 상태다. B 가 연 2027 그룹 상세를 두고 G1 에서 나갔다.
 * A 가 G1 에서 나가면 B 의 판은 동료 3(C)만 남고 B 와 A 의 축 줄·풀이·요령 기록 문자열이 결과 페이지와 opengraph 응답에서 사라진다.
 * 이어서 C 의 결과를 지우면 B 와 C 의 문자열도 사라지고 동료가 모두 떠났다는 문구가 나온다. opengraph 요청은 판 읽기를 부르지 않는다.
 * 스텁 위에서는 판이 없어 문자열이 없는 쪽 단언이 저절로 통과한다.
 * 그래서 A 가 나간 뒤 B 와 C 의 상세가 기록과 같다는 대조군을 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구는 UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.deep_member_label  uxkey:ux.fortune_calendar.09.axis_score
 *   uxkey:ux.fortune_calendar.09.axis_reading  uxkey:ux.fortune_calendar.09.work_tips  uxkey:ux.fortune_calendar.09.all_left_notice
 *   uxkey:ux.fortune_calendar.07.deep_member_label
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { describeThrown } from "./support/b11-deep-reading";
import { callGroupRoute, renderGroup, sessionOf } from "./support/b17-group-env";
import {
  KEPT_CANON,
  actualKeptMessages,
  callResultOpengraph,
  groupRecord,
  keptAreasOf,
  keptRecord,
  peerSlice,
  recordFragments,
  renderResultOf,
  setupKeptWorld,
} from "./support/b21-kept";
import { kstAt } from "./support/dates";
import { leakedIn } from "./support/forbidden";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePersons } from "./support/module-mocks";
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
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "axis_reading"), registry: "uxkey:ux.fortune_calendar.09.axis_reading" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
  { actual: fcKey("09", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.09.all_left_notice" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
] as const;

const G1 = GROUP_IDS.G1;
const NOW = kstAt("2027-03-02", "12:00:00");

it("TC-fortune-calendar-078 결제 확인 뒤에 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualKeptMessages(), KEPT_CANON);

  // 전제: 077 (가)의 상태. B 가 연 구매를 두고 G1 에서 나갔다.
  const world = setupKeptWorld(watch, {
    groups: [{ groupId: G1, members: ["A", "B", "C"] }],
    now: NOW,
    purchases: [purchaseSeed("group-deep", "opened", { subjectId: G1, viewerResultId: "r-b" })],
  });
  const beforeLeave = await renderGroup(sessionOf("B"), G1);
  const recordB = groupRecord(beforeLeave.html, "2027년 같이 일하는 요령");
  expect(recordB.labels, `나가기 전 B 의 상세 동료 표시 (렌더 던짐: ${describeThrown(beforeLeave.thrown)})`).toEqual([KEPT_CANON.memberLabel1, KEPT_CANON.memberLabel3]);
  const withA = peerSlice(recordB, 0);
  const withC = peerSlice(recordB, 1);
  expect(recordFragments(withA).length, "B 와 A 기록 문자열 수").toBe(9);
  expect(recordFragments(withC).length, "B 와 C 기록 문자열 수").toBe(9);
  // 풀이 문장이 C 쪽에도 똑같이 나오면 A 가 빠진 뒤에도 남을 수 있어 C 쪽에 없는 문자열만 A 몫으로 센다.
  const onlyA = recordFragments(withA).filter((text) => !recordFragments(withC).includes(text));
  expect(onlyA.length, "B 와 A 기록 가운데 C 쪽에 없는 문자열 수").toBeGreaterThan(0);

  const leftB = await callGroupRoute("groups-leave", G1, sessionOf("B"));
  expect(leftB.status, `B 의 G1 나가기 (던짐: ${leftB.thrown ?? "없음"})`).toBe(200);
  expect((await world.groups.listKeptPanels("r-b")).map((panel) => panel.reason), "나갈 때 B 의 남은 판 까닭").toEqual(["left"]);

  // A 가 나간다.
  const leftA = await callGroupRoute("groups-leave", G1, sessionOf("A"));
  expect(leftA.status, `A 의 G1 나가기 (던짐: ${leftA.thrown ?? "없음"})`).toBe(200);
  const afterA = await renderResultOf("B", "r-b");
  // 결과 페이지는 남은 판을 읽어야 그린다. opengraph 요청 동안의 호출만 세도록 그 바로 앞에서 감시 수를 비운다.
  watch.reset();
  const ogAfterA = await callResultOpengraph("B", "r-b");
  expect(keptRecord(keptAreasOf(afterA.html)[0]), `A 가 나간 뒤 B 판(대조군: B 와 C 상세는 기록과 같다) (렌더 던짐: ${describeThrown(afterA.thrown)})`).toEqual(withC);
  expect(leakedIn(onlyA, afterA.html), "A 가 나간 뒤 결과 페이지의 B 와 A 기록 문자열").toEqual([]);
  expect(leakedIn(onlyA, ogAfterA.text), `A 가 나간 뒤 opengraph 응답의 B 와 A 기록 문자열 (던짐: ${ogAfterA.thrown ?? "없음"})`).toEqual([]);
  expect(watch.counts().getKeptDeepPanels, "opengraph 요청 동안 남은 판 읽기 호출 수").toBe(0);

  // C 의 결과를 지운다.
  usePersons(groupPersonSource({ missing: ["r-c"] }));
  const removed = await settle(() => onResultDeleted("r-c", { groups: world.groups }));
  expect(removed.ok, `C 의 결과 지우기 훅 (던짐: ${removed.ok ? "없음" : describeThrown(removed.thrown)})`).toBe(true);
  const afterC = await renderResultOf("B", "r-b");
  watch.reset();
  const ogAfterC = await callResultOpengraph("B", "r-b");
  const areaAfterC = keptAreasOf(afterC.html)[0];
  expect(areaAfterC?.allLeft ?? [], "C 를 지운 뒤 판의 동료가 모두 떠났다는 문구").toEqual([KEPT_CANON.allLeft]);
  expect(keptRecord(areaAfterC), "C 를 지운 뒤 판의 동료 카드").toEqual({ labels: [], scores: [], readings: [], tips: [] });
  expect(leakedIn(recordFragments(withC), afterC.html), "C 를 지운 뒤 결과 페이지의 B 와 C 기록 문자열").toEqual([]);
  expect(leakedIn([...onlyA, ...recordFragments(withC)], ogAfterC.text), `C 를 지운 뒤 opengraph 응답의 기록 문자열 (던짐: ${ogAfterC.thrown ?? "없음"})`).toEqual([]);
  expect(watch.counts().getKeptDeepPanels, "C 를 지운 뒤 opengraph 요청 동안 남은 판 읽기 호출 수").toBe(0);
});
