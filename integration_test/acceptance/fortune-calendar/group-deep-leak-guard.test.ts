// @vitest-environment node
/**
 * TC-fortune-calendar-059: 사지 않은 기준의 그룹 축별 점수·풀이·요령은 보호 경로 어느 응답에도 없다.
 * 경우 넷(구매 없음·결제 확인 전·환불됨·열기 전)에서 그룹 쪽 경로와 서버 액션·결제 복귀·열어보기를 B 의 쿠키로 돈다.
 * 경우·경로마다 구매·그룹 저장소를 새로 seed 하고 읽기 감시를 0 으로 되돌린다.
 * 차례가 정해진 묶음 둘도 새 저장소에서 따로 돈다. (ㄱ) A 가 그룹을 지운 뒤 B 의 결과 페이지. (ㄴ) B 가 나간 뒤 B 의 결과 페이지.
 * 열기 전 경우의 열어보기는 B 가 지금 멤버라 200 과 B 기준 본문을 받는 것이 맞아서 금지 목록 단언에서 빼고 상태만 본다.
 * 스텁 위에서는 금지 목록 재료가 비어 누출 0건이 저절로 통과한다.
 * 그래서 금지 조각이 하나 이상이라는 확인과 연 구매로 바꾸면 그룹 페이지에 금지 조각이 보인다는 대조군을 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 남은 판 문구와 그룹 페이지 문구는 UXDR-0007 정본이다.
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.open_button
 *   uxkey:ux.fortune_calendar.09.axis_score
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { stubFetchBlockExternal } from "../open-to-unlock/support/fetch-swap";
import { groupCalls } from "./support/b17-guarded-group";
import { callGroupRoute, groupForbiddenParts, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import type { GroupWorld } from "./support/b17-group-env";
import { countKey, describeThrown, keyOf } from "./support/b11-deep-reading";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import type { PeriodForbidden } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useSession } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

vi.setConfig({ testTimeout: 240_000 });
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

const KEY_PAIRS = [
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
] as const;

interface CaseDef {
  name: string;
  seed: readonly PurchaseRecord[];
  /** 열기 전 경우만 열어보기가 200 을 받는다. */
  opensOk: boolean;
  /** 굳힌 판이 결과 페이지에 보이는 경우다. 결제 확인 뒤 환불되지 않은 구매만 판이 된다. */
  keeps: "none" | "pre_open";
}

const CASES: readonly CaseDef[] = [
  { name: "구매 없음", seed: [], opensOk: false, keeps: "none" },
  { name: "결제 확인 전", seed: [purchaseSeed("group-deep", "pending")], opensOk: false, keeps: "none" },
  { name: "환불됨", seed: [purchaseSeed("group-deep", "refunded")], opensOk: false, keeps: "none" },
  { name: "열기 전", seed: [purchaseSeed("group-deep", "preOpen")], opensOk: true, keeps: "pre_open" },
];

const TARGET = { groupId: "gfcaaaaaa2", year: 2027, queryYear: 2027, viewerResultId: "r-b" } as const;

function worldOf(seed: readonly PurchaseRecord[]): GroupWorld {
  return setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: seed, session: sessionOf("B") });
}

/** 연 구매로 바꾼 세계에서 B 의 쿠키로 그린 그룹 페이지에 보이는 금지 조각이다. */
async function openedPageLeaks(forbidden: PeriodForbidden): Promise<string[]> {
  worldOf([purchaseSeed("group-deep", "opened")]);
  const { html } = await renderGroup(sessionOf("B"), TARGET.groupId);
  return leakedIn(forbidden, html);
}

function keysOfJson(text: string): string {
  try {
    return Object.keys(JSON.parse(text) as object).sort().join(",");
  } catch {
    return "JSON 아님";
  }
}

/** 묶음 하나의 결과 페이지에서 남은 판이 구매 상태대로 보이는지 본다. */
function keptViolations(where: string, testCase: CaseDef, html: string, forbidden: PeriodForbidden): string[] {
  const out: string[] = [];
  const leaked = leakedIn(forbidden, html);
  if (leaked.length > 0) out.push(`${where}: 금지 조각 ${leaked.length}건`);
  const kept = countKey(html, keyOf("09", "kept_area"));
  if (testCase.keeps === "none" && kept !== 0) out.push(`${where}: 남은 판 ${kept}개가 있다`);
  if (testCase.keeps === "pre_open") {
    if (kept === 0) out.push(`${where}: 열기 전 표시가 없다`);
    if (countKey(html, keyOf("09", "axis_score")) > 0) out.push(`${where}: 열기 전 판에 축 점수 줄이 있다`);
  }
  return out;
}

it("TC-fortune-calendar-059 사지 않은 기준의 그룹 축별 점수·풀이·요령은 보호 경로 어느 응답에도 없다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

  const built = await settle(() => buildPeriodForbidden("B 기준 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027 })));
  expect(built.ok, `금지 목록 조각이 상품마다 하나 이상: ${built.ok ? "" : describeThrown(built.thrown)}`).toBe(true);
  if (!built.ok) return;
  const forbidden = built.value;
  expect(forbidden.fragments.length, "B 기준 금지 조각 수").toBeGreaterThan(0);

  const leaks = await openedPageLeaks(forbidden);
  expect(leaks, "연 구매로 바꾸면 그룹 페이지에 금지 조각이 보인다").not.toEqual([]);

  const blocked = stubFetchBlockExternal();
  const violations: string[] = [];
  let calls = 0;
  for (const testCase of CASES) {
    for (const probe of groupCalls(TARGET, sessionOf("B"))) {
      const world = worldOf(testCase.seed);
      useSession(sessionOf("B"));
      const where = `${testCase.name} ${probe.route}(${probe.label})`;
      const outcome = await settle(probe.call);
      const text = outcome.ok ? outcome.value.text : String(outcome.thrown);
      const status = outcome.ok ? outcome.value.status : null;
      calls += 1;

      if (probe.route === "fortune-calendar-open") {
        if (testCase.opensOk) {
          if (status !== 200) violations.push(`${where}: 열어보기가 200 이 아니다(상태 ${status})`);
        } else if (status === null || ![404, 409].includes(status)) {
          violations.push(`${where}: 열어보기 상태 ${status} (404 또는 409 여야 한다)`);
        }
        if (testCase.opensOk) continue;
      }
      if (probe.route === "groups-leave") {
        if (status !== 200 || !/"status"\s*:\s*"left"/.test(text) || !/"groupDeleted"\s*:\s*false/.test(text)) {
          violations.push(`${where}: 나가기 응답이 left·groupDeleted 거짓이 아니다(상태 ${status})`);
        }
        const keys = keysOfJson(text);
        if (keys !== "groupDeleted,status") violations.push(`${where}: 나가기 응답 칸이 ${keys} 이다`);
        if (leakedIn(forbidden, text).length > 0) violations.push(`${where}: 나가기 응답에 금지 조각`);
        continue;
      }
      if (probe.route === "groups-delete") {
        if (status !== 403) violations.push(`${where}: B 의 지우기가 403 이 아니다(상태 ${status})`);
        if ((await world.groups.findGroup(TARGET.groupId)) === null) violations.push(`${where}: B 의 지우기 뒤 그룹 행이 사라졌다`);
      }
      const leaked = leakedIn(forbidden, text);
      if (leaked.length > 0) violations.push(`${where}: 금지 조각 ${leaked.length}건`);
      const counts = watch.counts();
      if (counts.loadGroupDeepBody > 0 || counts.groupDeepMembers > 0) {
        violations.push(`${where}: loadGroupDeepBody ${counts.loadGroupDeepBody}회 groupDeepMembers ${counts.groupDeepMembers}회`);
      }
      if (probe.route === "group-opengraph" && world.reads().length > 0) {
        violations.push(`${where}: 이미지 요청에 저장소 읽기 ${world.reads().join("·")}`);
      }
    }

    // (ㄱ) A 의 쿠키로 지우기를 부른 뒤 B 의 결과 페이지를 B 의 쿠키로 그린다.
    const deleted = worldOf(testCase.seed);
    const deleteReply = await callGroupRoute("groups-delete", TARGET.groupId, sessionOf("A"));
    if (deleteReply.status !== 200 || !/"status"\s*:\s*"deleted"/.test(deleteReply.text)) {
      violations.push(`${testCase.name} (ㄱ) A 의 지우기 응답이 deleted 가 아니다(상태 ${deleteReply.status})`);
    }
    const afterDelete = await renderGroup(sessionOf("B"), "r-b", { name: "result-page" });
    violations.push(...keptViolations(`${testCase.name} (ㄱ) 지운 뒤 결과 페이지`, testCase, afterDelete.html, forbidden));
    if ((await deleted.groups.findGroup(TARGET.groupId)) !== null) violations.push(`${testCase.name} (ㄱ) 지운 뒤에도 그룹 행이 있다`);

    // (ㄴ) B 의 쿠키로 나가기를 부른 뒤 B 의 결과 페이지를 B 의 쿠키로 그린다.
    worldOf(testCase.seed);
    const leaveReply = await callGroupRoute("groups-leave", TARGET.groupId, sessionOf("B"));
    if (leaveReply.status !== 200) violations.push(`${testCase.name} (ㄴ) B 의 나가기 응답 상태 ${leaveReply.status}`);
    const afterLeave = await renderGroup(sessionOf("B"), "r-b", { name: "result-page" });
    violations.push(...keptViolations(`${testCase.name} (ㄴ) 나간 뒤 결과 페이지`, testCase, afterLeave.html, forbidden));
  }

  expect(blocked.blocked, "밖으로 나간 요청").toEqual([]);
  expect(calls, "돈 호출 수").toBe(CASES.length * 12);
  expect(violations, "새거나 어긋난 경로").toEqual([]);
});
