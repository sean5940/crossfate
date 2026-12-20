// @vitest-environment node
/**
 * TC-fortune-calendar-066: 남은 상세에 든 동료가 결과를 지우면 그 동료와의 궁합만 빠진다.
 * TC-fortune-calendar-065 의 지운 뒤 상태에서 C 의 결과를 지운다. B 의 결과 페이지 남은 판에는 동료 1 만 남고 동료 3 의 글자가 응답 어디에도 없다.
 * 공유 이미지를 만드는 동안 남은 판과 동료 행 읽기는 0회다. `onResultDeleted` 를 부르지 않고 사람 출처만 바꾼 경우도 같다.
 * 스텁 위에서는 동료 3 의 글자가 없는 것이 저절로 통과한다.
 * 그래서 지우기 전 B 가 상세 글자를 기록하는 대조군과 남은 판에 동료 1 이 있다는 단언을 앞에 둔다.
 * 경우마다 새 저장소에서 읽기 감시와 기록 글자를 센다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.deep_member  uxkey:ux.fortune_calendar.09.deep_member_label
 *   uxkey:ux.fortune_calendar.07.deep_member_label  uxkey:ux.fortune_calendar.07.axis_score
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { groupForbiddenParts, peerLabel, sessionOf } from "./support/b17-group-env";
import { deepRecordOf, deletedWorld, opengraphOf, resultPageOf } from "./support/b20-kept";
import type { DeepRecord, DeletedWorld } from "./support/b20-kept";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import type { PeriodForbidden } from "./support/forbidden";
import { groupPersonSource } from "./support/groups";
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
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.09.deep_member_label" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("07", "axis_score"), registry: "uxkey:ux.fortune_calendar.07.axis_score" },
] as const;

const EMPTY_RECORD: DeepRecord = { labels: [], axes: [], readings: [], tips: [] };
const firstHalf = (items: readonly string[]): string[] => items.slice(0, items.length / 2);

/** 동료 1 몫만 남은 기록이다. 동료 둘이 같은 개수의 줄을 가진 것을 쓴다. */
function firstPeerOf(record: DeepRecord): DeepRecord {
  return { labels: record.labels.slice(0, 1), axes: firstHalf(record.axes), readings: firstHalf(record.readings), tips: record.tips.slice(0, 1) };
}

/** 지운 뒤 B 의 결과 페이지와 공유 이미지에서 동료 3 이 빠졌는지 읽어 하나씩 단언한다. */
async function expectPeerGone(kept: DeletedWorld, record: DeepRecord, forbiddenC: PeriodForbidden, label: string): Promise<void> {
  const page = await resultPageOf(sessionOf("B"), "r-b");
  expect(countKey(page.html, keyOf("09", "kept_area")), `${label} B 결과 페이지의 09.kept_area (렌더 던짐: ${describeThrown(page.thrown)})`).toBe(1);
  expect(textsOfKeyAll(page.html, keyOf("09", "deep_member_label")), `${label} 남은 판 동료 표시`).toEqual([peerLabel(1)]);
  expect(deepRecordOf(page.html, "09"), `${label} 남은 판 글자가 동료 1 의 기록과 같음`).toEqual(firstPeerOf(record));
  expect(leakedIn(forbiddenC, page.html), `${label} 결과 페이지의 동료 3 글자`).toEqual([]);

  watch.reset();
  const readsBefore = kept.world.reads().length;
  const image = await opengraphOf("r-b");
  expect(watch.getKeptDeepPanels.mock.calls, `${label} opengraph 동안 getKeptDeepPanels 호출`).toHaveLength(0);
  expect(
    kept.world.reads().slice(readsBefore).filter((name) => name === "listKeptPeers" || name === "listKeptPanels"),
    `${label} opengraph 동안 남은 판·동료 행 읽기`,
  ).toEqual([]);
  expect(leakedIn(forbiddenC, image), `${label} 공유 이미지 응답의 동료 3 글자`).toEqual([]);
}

it("TC-fortune-calendar-066 남은 상세에 든 동료가 결과를 지우면 그 동료와의 궁합만 빠진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel1: GROUP_PAGE_MESSAGES_KO.memberLabel(1) }, { memberLabel1: peerLabel(1) });

  const built = await settle(() =>
    buildPeriodForbidden("B 기준 C 상세", groupForbiddenParts({ viewer: "B", peers: ["C"], year: 2027, alsoVisible: [{ viewer: "B", peers: ["A"] }] })),
  );
  expect(built.ok, `B 기준 C 금지 목록 조각이 하나 이상: ${built.ok ? "" : describeThrown(built.thrown)}`).toBe(true);
  if (!built.ok) return;

  // 결과를 지울 때 onResultDeleted 를 부르는 경우다.
  const hooked = await deletedWorld(watch, { record: true });
  const record = hooked.recorded ?? EMPTY_RECORD;
  // 대조군: 지우기 전 B 의 그룹 페이지는 동료 1·3 의 상세 글자를 보인다.
  expect(record.labels, "지우기 전 B 의 상세 동료 표시").toEqual([peerLabel(1), peerLabel(3)]);
  expect(record.axes.length > 0 && record.tips.length > 0, "지우기 전 B 가 기록한 축 줄·요령").toBe(true);
  expect(hooked.deleteReply.status, `A 의 지우기 (던짐: ${hooked.deleteReply.thrown ?? "없음"})`).toBe(200);

  usePersons(groupPersonSource({ missing: ["r-c"] }));
  await settle(() => onResultDeleted("r-c", { groups: hooked.world.groups }));
  const peers = await hooked.world.groups.listKeptPeers(hooked.bought.id);
  expect(peers.map((peer) => peer.peerResultId), "C 의 결과를 지운 뒤 남은 판의 동료 행").toEqual(["r-a"]);
  await expectPeerGone(hooked, record, built.value, "[훅 있음]");

  // onResultDeleted 를 부르지 않고 사람 출처만 바꾼 경우다. 새 저장소에서 센다.
  const unhooked = await deletedWorld(watch, { record: true });
  expect(unhooked.deleteReply.status, `[훅 없음] A 의 지우기 (던짐: ${unhooked.deleteReply.thrown ?? "없음"})`).toBe(200);
  usePersons(groupPersonSource({ missing: ["r-c"] }));
  await expectPeerGone(unhooked, unhooked.recorded ?? EMPTY_RECORD, built.value, "[훅 없음]");
});
