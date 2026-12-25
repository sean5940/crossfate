// @vitest-environment node
/**
 * TC-epic-20261116-i3-007(integration): 604명 표본의 결과마다 화면이 고른 반응 항목 키로 맞다를 보내면 한국어·영어·켜지지 않은 언어
 * 문맥에서 모두 저장되고 고르지 않은 키는 unknown_item 이며 두 키 집합이 같다.
 *
 * 머리 단언(본문 묶음의 `beforeAll`)은 TASK-0a 가 채운 값만 견준다: 표본 604명·id 서로 다름, `REACTION_KEY_LOCALE === 'ko'`, `reactionKeysOfResult` 의 인자 수.
 * 기록하는 결과 읽기 원천으로 `reactionKeysOfResult` 가 읽은 언어를 보는 거짓 통과 방지는 스텁이 원천을 부르지 않아 머리가 아니라 본문에 둔다.
 * 본문은 단언 묶음마다 독립 `it` 로 나눠 한 곳에서만 멈추지 않게 한다. 결과마다 어긋난 곳은 모아 개수와 앞 셋을 메시지에 싣는다.
 * 표본 604 결과를 시험 D1 에 한 번 넣고 문맥별 키 표를 한 번 만들어 모든 `it` 가 함께 쓴다.
 * 문맥은 화면이 있는 여섯 언어와 화면이 없는 `zz` 다. 화면 읽기의 locale 인자와 요청의 `Accept-Language`·언어 쿠키로 만든다.
 *
 * 2026-12-25 켜지지 않은 언어 문맥을 `zz` 하나에서 실제로 준비된 언어 넷으로 넓혔다. 번역이 없는 언어의 항목은 한국어로 채우지 않고
 * 빼게 되어(커밋 bd21d3c4) 세부형 문장이 없는 `zz` 로는 화면 키를 견줄 수 없다. `zz` 는 저장 요청에만 남긴다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { R0 } from "./support/heads";
import {
  CONTEXTS,
  ENABLED_LOCALE_SETS,
  collectKeyRows,
  recordingSource,
  sameList,
  saveRequest,
  seedSampleResults,
  setEnabledLocales,
  summarize,
  withoutTimingKeys,
  type ResultKeyRow,
} from "./support/tc007-reaction";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/tc007-reaction")).configModuleWithHolder(await o<typeof import("@/i18n/config")>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 1_800_000, hookTimeout: 300_000 });

beforeAll(() => {
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261116-i3-007-secret");
});

afterAll(() => {
  setEnabledLocales(["ko", "en"]);
  vi.unstubAllEnvs();
  vi.resetModules();
});

interface World {
  rows: readonly ResultKeyRow[];
}

let worldPromise: Promise<World> | undefined;

/** 표본 604 결과를 시험 D1 에 넣고 문맥별 키 표를 만든다. 파일에서 한 번만 한다. */
function world(): Promise<World> {
  worldPromise ??= (async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const sample = syntheticSample604();
    await seedSampleResults(resetFixtureDb(), sample);
    return { rows: await collectKeyRows(sample) };
  })();
  return worldPromise;
}

async function reactionDeps() {
  const { getReactionStore } = await import("@/server/reactions/reaction-store");
  const { getCreatorCheck } = await import("@/server/result-view/creator-check");
  const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");
  const store = getReactionStore();
  return { store, deps: { store, clock: { now: () => R0() }, creators: getCreatorCheck(), readings: getResultReadingSource() } };
}

describe("반응 항목 키의 언어 독립", () => {
  // 머리 단언: 표본이 604명이고 id 가 서로 다르며 REACTION_KEY_LOCALE 이 ko 이고 reactionKeysOfResult 의 인자 수가 2 이하다.
  // TC-ID 를 단 별도 시험으로 두면 스텁 위에서 green 이라 red-first 판정이 이 TC 를 막아 `beforeAll` 에 둔다.
  beforeAll(async () => {
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const { REACTION_KEY_LOCALE, reactionKeysOfResult } = await import("@/server/result-view/reaction-keys");
    const sample = syntheticSample604();

    expect(sample, "머리: 표본 길이").toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size, "머리: 표본 id 가 서로 다르다").toBe(604);
    expect(REACTION_KEY_LOCALE, "머리: 반응 키 언어 상수").toBe("ko");
    expect(reactionKeysOfResult.length, "머리: reactionKeysOfResult 의 인자 수(source, resultId)").toBeLessThanOrEqual(2);
  });

  it("TC-epic-20261116-i3-007 (가)(나) 한국어·영어·켜지지 않은 언어 문맥의 화면 항목 키가 서로 같고 반응 API 의 키에서 시기 항목 키를 뺀 것과 같다", async () => {
    const { rows } = await world();
    const problems: string[] = [];
    for (const row of rows) {
      const ko = row.screen.ko;
      for (const context of CONTEXTS) {
        if (!sameList(ko, row.screen[context.name])) problems.push(`${row.id} ${context.name}: 화면 키 [${row.screen[context.name]}] ko 화면 키 [${ko}]`);
      }
      if (ko.length === 0) problems.push(`${row.id}: ko 화면 항목이 없다`);
      if (row.api === null) {
        problems.push(`${row.id}: reactionKeysOfResult 가 ${row.apiError === null ? "null" : `던졌다(${row.apiError})`}`);
      } else if (!sameList([...ko].sort(), withoutTimingKeys(row.api).sort())) {
        problems.push(`${row.id}: 화면 키 [${ko}] 반응 API 키(시기 뺌) [${withoutTimingKeys(row.api)}]`);
      }
    }
    expect(rows, "결과 표가 604개").toHaveLength(604);
    expect(problems.length, summarize("(가)(나) 문맥별 화면 키·반응 API 키", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-007 반응 API 가 키를 읽을 때 쓴 언어가 늘 ko 이고 켜진 언어 목록을 셋으로 바꿔도 키 목록과 읽은 언어가 같다", async () => {
    const { rows } = await world();
    const { reactionKeysOfResult } = await import("@/server/result-view/reaction-keys");
    const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");
    const { enabledLocales } = await import("@/i18n/config");

    const problems: string[] = [];
    try {
      for (const locales of ENABLED_LOCALE_SETS) {
        setEnabledLocales(locales);
        // 대체가 걸렸는지 본다. 걸리지 않았으면 아래 되풀이가 같은 값을 세 번 보는 것뿐이다.
        if (!sameList(enabledLocales(), locales)) problems.push(`[${locales}]: enabledLocales() 가 ${JSON.stringify(enabledLocales())} 이다(대체가 걸리지 않았다)`);
        for (const row of rows) {
          const { source, locales: recorded } = recordingSource(getResultReadingSource());
          let keys: readonly string[] | null = null;
          try {
            keys = await reactionKeysOfResult(source, row.id);
          } catch (error) {
            problems.push(`${row.id} [${locales}]: 던졌다(${error instanceof Error ? error.message : String(error)})`);
            continue;
          }
          if (keys === null) problems.push(`${row.id} [${locales}]: 키 목록이 null`);
          if (recorded.length === 0) problems.push(`${row.id} [${locales}]: 결과 읽기 원천의 reading 이 한 번도 불리지 않았다`);
          if (recorded.some((locale) => locale !== "ko")) problems.push(`${row.id} [${locales}]: 읽은 언어 ${JSON.stringify(recorded)}`);
          if (JSON.stringify(keys) !== JSON.stringify(row.api)) problems.push(`${row.id} [${locales}]: 키 목록 ${JSON.stringify(keys)} 기본 목록 ${JSON.stringify(row.api)}`);
        }
      }
    } finally {
      setEnabledLocales(["ko", "en"]);
    }
    expect(problems.length, summarize("읽은 언어·켜진 언어 되풀이", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-007 (다) 화면이 고른 키로 맞다를 보내면 모든 언어 문맥에서 저장되고 결과마다 행 수가 화면 항목 수와 같다", async () => {
    const { rows } = await world();
    const { handleReactionRequest } = await import("@/server/reactions/handle-reaction");
    const { store, deps } = await reactionDeps();

    const problems: string[] = [];
    for (const row of rows) {
      if (row.api === null) problems.push(`${row.id}: reactionKeysOfResult 가 null 이라 화면 키가 반응 API 키에 드는지 견줄 수 없다`);
      else {
        const missing = row.screen.ko.filter((key) => !row.api?.includes(key));
        if (missing.length > 0) problems.push(`${row.id}: 화면 키 [${missing}] 가 반응 API 키에 없다`);
      }
      for (const context of CONTEXTS) {
        for (const key of row.screen[context.name]) {
          const response = await handleReactionRequest(saveRequest(context, row.cookie, row.id, key), deps);
          if (response.status !== "saved") problems.push(`${row.id} ${context.name} ${key}: 응답 ${JSON.stringify(response)}`);
        }
      }
    }

    // 같은 (결과, 키)를 여러 문맥이 다시 보내도 행이 늘지 않는다.
    const saved = new Map<string, { itemKey: string; value: string }[]>();
    for (const stored of await store.listReactionRows()) saved.set(stored.resultId, [...(saved.get(stored.resultId) ?? []), { itemKey: stored.itemKey, value: stored.value }]);
    for (const row of rows) {
      const mine = saved.get(row.id) ?? [];
      const keys = mine.map((stored) => stored.itemKey);
      if (mine.length !== row.screen.ko.length || !sameList([...keys].sort(), [...row.screen.ko].sort()) || mine.some((stored) => stored.value !== "yes")) {
        problems.push(`${row.id}: 저장된 행 ${JSON.stringify(mine)} 화면 항목 키 [${row.screen.ko}]`);
      }
    }
    expect(problems.length, summarize("(다) 화면 키 저장", problems)).toBe(0);
  });

  it("TC-epic-20261116-i3-007 (라) 고르지 않은 키는 모든 언어 문맥에서 400 unknown_item 이고 행이 늘지 않으며 없는 결과는 404 not_found 다", async () => {
    const { rows } = await world();
    const { handleReactionRequest, httpStatusOfReaction } = await import("@/server/reactions/handle-reaction");
    const { ITEM_KEY_PATTERN } = await import("@/server/result-view/reaction-items");
    const { creatorCookieHeader } = await import("@/server/result-view/creator-check");
    const { store, deps } = await reactionDeps();

    const malformed = ["", "x", "a b", "k".repeat(300)];
    expect(malformed.filter((key) => ITEM_KEY_PATTERN.test(key)), "패턴에 안 맞아야 하는 키 가운데 맞는 키").toEqual([]);

    // 다른 결과의 키: 표본 전체 화면 키 가운데 이 결과의 화면 키도 반응 API 키도 아닌 것.
    const pool = [...new Set(rows.flatMap((row) => row.screen.ko))];
    const problems: string[] = [];
    const rowsBefore = (await store.listReactionRows()).length;
    for (const row of rows) {
      const foreign = pool.find((key) => !row.screen.ko.includes(key) && !(row.api ?? []).includes(key));
      if (row.api === null) problems.push(`${row.id}: reactionKeysOfResult 가 null 이라 고르지 않은 키를 정할 수 없다`);
      if (foreign === undefined) {
        problems.push(`${row.id}: 표본에 이 결과의 키가 아닌 다른 결과의 키가 없다`);
        continue;
      }
      if (!ITEM_KEY_PATTERN.test(foreign)) problems.push(`${row.id}: 다른 결과의 키 ${foreign} 가 패턴에 맞지 않는다`);
      for (const context of CONTEXTS) {
        for (const key of [foreign, ...malformed]) {
          const response = await handleReactionRequest(saveRequest(context, row.cookie, row.id, key), deps);
          if (response.status !== "error" || response.code !== "unknown_item" || httpStatusOfReaction(response) !== 400) {
            problems.push(`${row.id} ${context.name} ${JSON.stringify(key.slice(0, 20))}: 응답 ${JSON.stringify(response)}`);
          }
        }
      }
    }
    const rowsAfter = (await store.listReactionRows()).length;
    if (rowsAfter !== rowsBefore) problems.push(`저장된 행이 ${rowsBefore} 에서 ${rowsAfter} 로 늘었다`);

    // 시험이 쓴 결과 아이디가 없는 결과이면 404 not_found 이고 행이 0건이다.
    const missingId = "s-none-1";
    for (const context of CONTEXTS) {
      const cookie = await creatorCookieHeader([missingId]);
      const response = await handleReactionRequest(saveRequest(context, cookie, missingId, pool[0] ?? "axis:A1_positive:0"), deps);
      if (response.status !== "error" || response.code !== "not_found" || httpStatusOfReaction(response) !== 404) {
        problems.push(`없는 결과 ${context.name}: 응답 ${JSON.stringify(response)}`);
      }
    }
    if ((await store.listReactionRows()).some((stored) => stored.resultId === missingId)) problems.push(`없는 결과 ${missingId} 의 행이 저장됐다`);
    expect(problems.length, summarize("(라) 고르지 않은 키·없는 결과", problems)).toBe(0);
  });
});
