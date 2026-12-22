// @vitest-environment node
/**
 * TC-result-expectation-gap-013: 항목 키 하나가 판정 하나에 대응하는지 본다(처리기에 저장 요청을 보내 기록된 키를 모은다).
 * TC-result-expectation-gap-027: 다른 브라우저가 보낸 저장·취소 요청이 route 에서 거부되고 기록이 그대로인지 본다.
 *
 * 스텁에서도 assertion 실패로 끝나게, 던질 수 있는 호출은 settle 로 감싸고 어긋난 점은 목록에 모아 한 번에 견준다.
 */

import { isDeepStrictEqual } from "node:util";

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { MemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";

import { creatorCookieHeaderFor, otherBrowserContexts, restoreOwnerSecret, useOwnerSecret } from "./support/browser-context";
import { expectFixturesReady, loadRepresentatives } from "./head-checks";
import { createReadingSource, loadReadings, useReadingSource } from "./support/reading-fixture";
import { useReactionStore } from "./support/store-swap";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  (await import("./support/store-swap")).reactionStoreModule(await importOriginal()),
);

vi.setConfig({ testTimeout: 60_000 });

const ENDPOINT = "http://localhost/api/result-reactions";
const CLOCK = { now: () => new Date("2026-11-03T10:00:00+09:00") };

beforeEach(() => {
  useOwnerSecret();
  useReadingSource(createReadingSource({}));
});

afterEach(() => {
  restoreOwnerSecret();
  vi.restoreAllMocks();
});

function requestOf(body: unknown, cookie: string | null): Request {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (cookie !== null) headers.cookie = cookie;
  return new Request(ENDPOINT, { method: "POST", headers, body: JSON.stringify(body) });
}

it("TC-result-expectation-gap-013 항목 키 하나가 판정 하나에 대응한다", async () => {
  await expectFixturesReady();
  const { handleReactionRequest } = await import("@/server/reactions/handle-reaction");
  const { getCreatorCheck } = await import("@/server/result-view/creator-check");
  const { ITEM_KEY_PATTERN, itemKeyOf, selectReactionItemsFor } = await import("@/server/result-view/reaction-items");
  const { PERSONALITY_SECTION_ID } = await import("@/server/result-view/assemble");
  const { SUBTYPE_SYSTEM, isTypeSentenceSource } = await import("@/server/result-view/subtypes");
  const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME, dumpSelection } = await import("@/server/results/selection-snapshot");

  const readings = await loadReadings(["ko"]);
  const problems: string[] = [];
  const triplesByKey = new Map<string, Set<string>>();
  const pairsByKey = new Map<string, Set<string>>();
  let savedTotal = 0;

  for (const entry of readings) {
    const reading = entry.readings.ko;
    const fixture = SELECTION_FIXTURE_INPUTS.find((candidate) => candidate.id === entry.inputId);
    if (reading === undefined || fixture === undefined) {
      problems.push(`${entry.id}: 읽기나 입력이 없다`);
      continue;
    }
    const store = createMemoryReactionStore();
    const deps = { store, clock: CLOCK, creators: getCreatorCheck(), readings: createReadingSource({}) };
    const cookie = creatorCookieHeaderFor([entry.id]);
    // 화면이 내는 반응 항목은 selectReactionItemsFor 가 고른다(epic-20261116-i2). 마지막 자리가 성격 설명(others)의 세부형 문장일 수 있다.
    const items = selectReactionItemsFor(reading.personality);

    for (const item of items) {
      const sent = await settle(() => handleReactionRequest(requestOf({ resultId: entry.id, itemKey: item.itemKey, op: "save", value: "yes" }, cookie), deps));
      if (!sent.ok) problems.push(`${entry.id} ${item.itemKey}: 저장 요청이 던졌다 ${describeError(sent.error)}`);
      else if (sent.value.status !== "saved") problems.push(`${entry.id} ${item.itemKey}: 저장 응답이 ${JSON.stringify(sent.value)}`);
    }

    const snapshot = await settle(() => dumpSelection(fixture.input, "ko", SELECTION_REFERENCE_TIME));
    const personalitySources = snapshot.ok
      ? (snapshot.value.sections.find((section) => section.sectionId === PERSONALITY_SECTION_ID)?.sources ?? [])
      : [];
    const rows = await store.listReactionRows();
    const keys = rows.map((row) => row.itemKey);
    savedTotal += keys.length;
    if (new Set(keys).size !== keys.length) problems.push(`${entry.id}: 한 결과 안에 같은 키가 있다`);

    for (const item of items) {
      const key = item.itemKey;
      const [system, verdict, slot] = key.split(":");
      const { source } = item;
      if (!keys.includes(key)) problems.push(`${entry.id} ${key}: 저장된 행에 없다`);
      if (!ITEM_KEY_PATTERN.test(key) || key.length > 128) problems.push(`${entry.id} ${key}: 키 꼴이 어긋난다`);
      if (system !== source.system || verdict !== source.verdict || slot !== String(source.slot)) {
        problems.push(`${entry.id} ${key}: 키 조각이 source ${JSON.stringify(source)} 와 다르다`);
      }
      if (itemKeyOf(source) !== key) problems.push(`${entry.id} ${key}: itemKeyOf 가 ${itemKeyOf(source)} 이다`);
      // 세부형 문장 항목(출처 system 이 subtype32)은 대유형 판정이 고르던 자리에 들어앉은 문장이다(ADR-0039 6절).
      // 그 자리의 옛 출처는 같은 slot 에서 isTypeSentenceSource 가 참인 판정 출처라서 구획 sources 와는 그 출처로 견준다.
      // 새 규칙(epic-20261116-i2)에서는 마지막 자리가 성격 설명(others)의 세부형 문장일 수 있어 그 문장은 옛 선택 덤프의 구획 출처에 같은 자리 판정 출처가 없다.
      // 그때는 selectReactionItemsFor 에 넣은 읽기의 성격 문장(features·others) 출처에서 같은 출처를 찾는다.
      const readingSources = [...reading.personality.features, ...reading.personality.others].map((sentence) => sentence.source);
      // 선택 덤프는 키를 이름순으로 낸다. 그래서 키 순서는 보지 않고 값만 견준다.
      const slotSource =
        source.system === SUBTYPE_SYSTEM
          ? (personalitySources.find((candidate) => candidate.slot === source.slot && isTypeSentenceSource(candidate, "personality")) ??
            readingSources.find((candidate) => isDeepStrictEqual(candidate, source)))
          : personalitySources.find((candidate) => isDeepStrictEqual(candidate, source));
      if (slotSource === undefined) {
        problems.push(`${entry.id} ${key}: source 가 성격 설명 구획 sources 에 없다`);
      }
      const triples = triplesByKey.get(key) ?? new Set<string>();
      triples.add(JSON.stringify(source));
      triplesByKey.set(key, triples);
      const pairs = pairsByKey.get(key) ?? new Set<string>();
      pairs.add(`${source.system}:${source.verdict}`);
      pairsByKey.set(key, pairs);
    }
  }

  for (const [key, triples] of triplesByKey) {
    if (triples.size !== 1) problems.push(`${key}: 서로 다른 (system, verdict, slot) ${triples.size}개가 같은 키를 갖는다`);
  }
  for (const [key, pairs] of pairsByKey) {
    if (pairs.size !== 1) problems.push(`${key}: 서로 다른 (system, verdict) ${pairs.size}개를 가리킨다`);
  }

  expect(savedTotal, "저장된 행 총수").toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

it("TC-result-expectation-gap-027 다른 브라우저가 보낸 저장·취소 요청은 거부되고 기록이 그대로다", async () => {
  await expectFixturesReady();
  const { R_MAIN, k1, k2 } = await loadRepresentatives();
  const resultId = R_MAIN as string;
  const keyOne = k1 as string;
  const keyTwo = k2 as string;
  const seed = [{ resultId, itemKey: keyOne, value: "yes" as const, reactedAt: new Date("2026-11-03T09:00:00+09:00") }];

  const store: MemoryReactionStore = createMemoryReactionStore(seed);
  useReactionStore(store);
  const saveSpy = vi.spyOn(store, "saveReaction");
  const clearSpy = vi.spyOn(store, "clearReaction");
  const before = structuredClone(store.snapshot());

  const { POST } = await import("@/app/api/result-reactions/route");
  const saveBody = { resultId, itemKey: keyTwo, op: "save", value: "yes" };
  const clearBody = { resultId, itemKey: keyOne, op: "clear" };

  const rejected: { context: string; status: number | null; body: unknown }[] = [];
  for (const context of otherBrowserContexts(resultId)) {
    for (const body of [saveBody, clearBody]) {
      const response = await settle(async () => {
        const res = await POST(requestOf(body, context.cookie));
        return { status: res.status, body: await res.json() };
      });
      rejected.push({
        context: `${context.name} ${body.op}`,
        status: response.ok ? response.value.status : null,
        body: response.ok ? response.value.body : describeError(response.error),
      });
    }
  }

  expect(rejected.length, "다른 브라우저 응답 수").toBe(6);
  expect(rejected.filter((entry) => entry.status !== 403), "403 이 아닌 응답").toEqual([]);
  expect(rejected.filter((entry) => JSON.stringify(entry.body) !== JSON.stringify({ status: "error", code: "forbidden" })), "forbidden 본문이 아닌 응답").toEqual([]);
  expect(saveSpy, "saveReaction 호출").toHaveBeenCalledTimes(0);
  expect(clearSpy, "clearReaction 호출").toHaveBeenCalledTimes(0);
  expect(store.snapshot(), "저장소가 요청 전과 같다").toEqual(before);
  expect(before.length, "요청 전 seed 기록 수").toBe(1);

  // 대조군: 창작자 문맥은 같은 두 요청이 통과한다.
  const controlStore = createMemoryReactionStore(seed);
  useReactionStore(controlStore);
  const creatorCookie = creatorCookieHeaderFor([resultId]);
  const controlSave = await settle(async () => {
    const res = await POST(requestOf(saveBody, creatorCookie));
    return { status: res.status, body: (await res.json()) as { status?: string } };
  });
  const controlClear = await settle(async () => {
    const res = await POST(requestOf(clearBody, creatorCookie));
    return { status: res.status, body: (await res.json()) as { status?: string } };
  });
  expect(controlSave.ok && [controlSave.value.status, controlSave.value.body.status], "창작자 저장 응답").toEqual([200, "saved"]);
  expect(controlClear.ok && [controlClear.value.status, controlClear.value.body.status], "창작자 취소 응답").toEqual([200, "cleared"]);
});
