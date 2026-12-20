// @vitest-environment node
/**
 * TC-fortune-calendar-088: 모듈 대체 없는 사람 입력의 소축 원값으로 그룹 점수가 나온다.
 * 이 파일만 사람 출처 모듈을 대체하지 않는다. 그 아래 결과 저장(`@/lib/db` 의 `store()`)만 대역으로 바꿔
 * 그룹 픽스처 A·B·C 의 생년월일로 결과 셋을 만든다(support/b27-reading-source.ts).
 * 기대 원값은 기존 결과 계산(`computeAll` 뒤 `crossRead`)이 낸 소축 평균이다. 지어낸 픽스처 값이 아니다.
 * 소축이 아직 null 이면(스텁) `subAxes` 가 null 이 아니라는 expect 로 먼저 실패한다.
 *
 * Key 는 레지스트리와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.overall_score
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import type { SubAxisValues } from "@/server/fortune-calendar/person-source";
import { overallWorkScore, workAxisScores, WORK_AXES } from "@/server/groups/work-axes";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { memoryGroupWorld } from "./support/b15-groups";
import { describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { renderGroup, sessionOf } from "./support/b17-group-env";
import { kstAt } from "./support/dates";
import { GROUP_IDS, GROUP_RESULTS } from "./support/groups";
import { resetFortuneCalendar, useGroups, useNow, usePurchases, useReleased } from "./support/module-mocks";
import { settle } from "./support/observe";

vi.setConfig({ testTimeout: 60_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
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
vi.mock("@/lib/db", async (importOriginal) => {
  const seed = await import("./support/b27-reading-source");
  return { ...(await importOriginal<object>()), ...seed.readingStoreModule({ births: seed.GROUP_BIRTHS, removed: seed.REMOVED_READINGS }) };
});

afterEach(async () => {
  resetFortuneCalendar();
  (await import("./support/b27-reading-source")).clearRemovedReadings();
});

const G = GROUP_IDS.G;
const RESULT_KEYS = ["A", "B", "C"] as const;
const SUB_AXIS_IDS = WORK_AXES.flatMap((axis) => axis.subAxes);

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
});

/** 실제 사람 출처의 소축이다. null 이면 어느 결과인지와 던진 값을 밝혀 expect 로 실패한다. */
async function adapterRaw(resultId: string): Promise<SubAxisValues> {
  const settled = await settle(() => getPersonSource().subAxes(resultId));
  const value = settled.ok ? settled.value : null;
  expect(value, `${resultId} 의 소축 (던짐: ${settled.ok ? "없음" : describeThrown(settled.thrown)})`).not.toBeNull();
  return value as SubAxisValues;
}

it("TC-fortune-calendar-088 세 결과의 소축은 묶인 소축 id 마다 -2 이상 2 이하의 유한한 값이다", async () => {
  for (const key of RESULT_KEYS) {
    const raw = await adapterRaw(GROUP_RESULTS[key].resultId);
    expect(Object.keys(raw).sort(), `${key} 의 소축 id`).toEqual([...SUB_AXIS_IDS].sort());
    for (const id of SUB_AXIS_IDS) {
      const value = raw[id];
      expect(Number.isFinite(value), `${key} ${id} 가 유한한 값`).toBe(true);
      expect(value, `${key} ${id} 가 -2 이상`).toBeGreaterThanOrEqual(-2);
      expect(value, `${key} ${id} 가 2 이하`).toBeLessThanOrEqual(2);
    }
  }
});

it("TC-fortune-calendar-088 세 결과의 소축 값은 기존 결과 계산이 낸 원값과 id 마다 같다", async () => {
  const { legacyRawSubAxes } = await import("./support/b27-reading-source");
  for (const key of RESULT_KEYS) {
    const raw = await adapterRaw(GROUP_RESULTS[key].resultId);
    const legacy = legacyRawSubAxes(GROUP_RESULTS[key].birth);
    for (const id of SUB_AXIS_IDS) expect(raw[id], `${key} ${id} 의 원값`).toBe(legacy[id]);
  }
});

it("TC-fortune-calendar-088 어댑터 원값으로 점수를 부르면 오류 없이 점수마다 0 이상 100 이하 정수가 나온다", async () => {
  const a = await adapterRaw(GROUP_RESULTS.A.resultId);
  const b = await adapterRaw(GROUP_RESULTS.B.resultId);
  const c = await adapterRaw(GROUP_RESULTS.C.resultId);
  for (const [name, peer] of [["B:A", a], ["B:C", c]] as const) {
    const scored = await settle(() => workAxisScores(b, peer));
    expect(scored.ok, `${name} 점수 계산 (던짐: ${scored.ok ? "없음" : describeThrown(scored.thrown)})`).toBe(true);
    const scores = scored.ok ? scored.value : [];
    expect(scores.length, `${name} 축 점수 개수`).toBe(WORK_AXES.length);
    for (const score of scores) {
      expect(Number.isInteger(score.score), `${name} ${score.id} 가 정수`).toBe(true);
      expect(score.score, `${name} ${score.id} 가 0 이상`).toBeGreaterThanOrEqual(0);
      expect(score.score, `${name} ${score.id} 가 100 이하`).toBeLessThanOrEqual(100);
    }
    const overall = await settle(() => overallWorkScore(scores));
    expect(overall.ok, `${name} 종합 점수 계산`).toBe(true);
    const value = overall.ok ? overall.value : -1;
    expect(Number.isInteger(value), `${name} 종합이 정수`).toBe(true);
    expect(value, `${name} 종합이 0 이상`).toBeGreaterThanOrEqual(0);
    expect(value, `${name} 종합이 100 이하`).toBeLessThanOrEqual(100);
  }
});

it.each([
  { label: "2026-12-31 23:59:59", now: kstAt("2026-12-31", "23:59:59") },
  { label: "2027-01-01 00:00:00", now: kstAt("2027-01-01", "00:00:00") },
])("TC-fortune-calendar-088 $label 에 B 가 그룹 페이지를 열면 A·C 카드의 종합 점수가 두 사람의 점수와 같다", async ({ now }) => {
  const a = await adapterRaw(GROUP_RESULTS.A.resultId);
  const b = await adapterRaw(GROUP_RESULTS.B.resultId);
  const c = await adapterRaw(GROUP_RESULTS.C.resultId);
  const expected = [a, c].map((peer) => GROUP_PAGE_MESSAGES_KO.overallScore(overallWorkScore(workAxisScores(b, peer))));

  const made = await memoryGroupWorld([{ groupId: G, creator: GROUP_RESULTS.A.resultId, others: [GROUP_RESULTS.B.resultId, GROUP_RESULTS.C.resultId] }]);
  useGroups(made.store);
  useNow(now);
  const page = await renderGroup(sessionOf("B"), G, { locale: "ko" });
  expect(textsOfKeyAll(page.html, keyOf("07", "overall_score")), `B 의 종합 점수 (렌더 던짐: ${describeThrown(page.thrown)})`).toEqual(expected);
});

it("TC-fortune-calendar-088 대역에 없는 결과 id 의 소축은 null 이다", async () => {
  await adapterRaw(GROUP_RESULTS.A.resultId);
  const settled = await settle(() => getPersonSource().subAxes("r-none"));
  expect(settled.ok ? settled.value : "던짐", "없는 결과의 소축").toBeNull();
});

it("TC-fortune-calendar-088 지운 결과의 소축은 null 이다", async () => {
  await adapterRaw(GROUP_RESULTS.C.resultId);
  const { REMOVED_READINGS } = await import("./support/b27-reading-source");
  REMOVED_READINGS.push(GROUP_RESULTS.C.resultId);
  const settled = await settle(() => getPersonSource().subAxes(GROUP_RESULTS.C.resultId));
  expect(settled.ok ? settled.value : "던짐", "지운 결과의 소축").toBeNull();
});
