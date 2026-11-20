// @vitest-environment node
/**
 * TC-epic-20261116-i2-002(integration): axis-only 결과의 새 세부형 문장 항목에 맞다·아니다를 보내면 한국어·영어 모두 unknown_item 없이
 * 저장되고 다른 브라우저에는 반응 항목이 보이지 않는다.
 *
 * 머리 단언은 F 머리 단언과 `a1`·`a2` 가 서로 다른 axis-only 결과이고 그 결과의 `others` 에 세부형 문장 후보 `c` 가 있는 것이다.
 * 세부형 항목 1개를 `selectReactionItemsFor` 가 내는지는 이 TC 를 소유한 task 가 채우는 값이라 머리가 아니라 본문에서 견준다.
 * 저장 요청은 시험이 직접 고른 후보 `c` 의 항목 키로 보낸다(스텁에서도 요청이 나가 `unknown_item` 이 assertion 으로 드러난다).
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { lowestSlotSubtypeSentence } from "./support/candidates";
import { expectFixtureHead, seedFixtureResults } from "./support/fixture-results";
import { LOCALES, R0 } from "./support/heads";
import { readReactionItems } from "./support/reaction-html";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 300_000 });

beforeAll(() => {
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261116-i2-002-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("axis-only 새 항목 반응 저장", () => {
  it("TC-epic-20261116-i2-002 axis-only 결과의 새 세부형 문장 항목에 맞다·아니다를 보내면 한국어·영어 모두 unknown_item 없이 저장되고 다른 브라우저에는 반응 항목이 보이지 않는다", async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { itemKeyOf, pickReactionItems, selectReactionItemsFor } = await import("@/server/result-view/reaction-items");
    const { SUBTYPE_SYSTEM } = await import("@/server/result-view/subtypes");
    const { handleReactionRequest } = await import("@/server/reactions/handle-reaction");
    const { getReactionStore } = await import("@/server/reactions/reaction-store");
    const { creatorCookieHeader, getCreatorCheck } = await import("@/server/result-view/creator-check");
    const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");

    // 머리: F 머리 단언
    const { fixtures, results } = await seedFixtureResults(resetFixtureDb());
    await expectFixtureHead(fixtures);

    // 머리: a1·a2 가 서로 다른 axis-only 결과이고 각각 후보 c 가 있다.
    const axisOnly = results.filter((result) => result.kind === "axis-only");
    expect(axisOnly.length, `머리: axis-only 결과 수(둘 미만이면 실패). 입력 id ${axisOnly.map((r) => r.inputId).join(",")}`).toBeGreaterThanOrEqual(2);
    const [a1, a2] = axisOnly;
    if (a1 === undefined || a2 === undefined) return;
    expect(a1.resultId, "머리: a1 과 a2 는 서로 다른 결과").not.toBe(a2.resultId);
    for (const result of [a1, a2]) {
      const reading = await buildResultReading(result.input, "ko", R0());
      expect(lowestSlotSubtypeSentence(reading.personality.others), `머리: ${result.resultId} 의 others 에 세부형 문장 후보 c`).toBeDefined();
    }

    const store = getReactionStore();
    const send = async (resultId: string, itemKey: string, value: "yes" | "no") => {
      const cookie = await creatorCookieHeader([resultId]);
      const request = new Request("http://localhost/api/result-reactions", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ resultId, itemKey, op: "save", value }),
      });
      return handleReactionRequest(request, { store, clock: { now: () => R0() }, creators: getCreatorCheck(), readings: getResultReadingSource() });
    };

    const problems: string[] = [];
    const expectedRows: { resultId: string; itemKey: string; value: string }[] = [];
    const sentKeys: Record<string, Record<string, string>> = { [a1.resultId]: {}, [a2.resultId]: {} };
    for (const locale of LOCALES) {
      const pairs = [
        { result: a1, value: "yes" as const },
        { result: a2, value: "no" as const },
      ];
      for (const { result, value } of pairs) {
        const where = `${result.resultId} ${locale}`;
        const reading = await buildResultReading(result.input, locale, R0());
        const c = lowestSlotSubtypeSentence(reading.personality.others);
        const selected = selectReactionItemsFor(reading.personality);
        const selectedSubtype = selected.filter((item) => item.source.system === SUBTYPE_SYSTEM);
        const key = c === undefined ? "" : itemKeyOf(c.source);
        sentKeys[result.resultId]![locale] = key;

        // 화면(C)의 세부형 항목 키와 selectReactionItemsFor 가 낸 키가 시험이 직접 고른 c 의 키와 같다.
        const screen = await observeSubtypeScreen({ resultId: result.resultId, locale, creator: true });
        const screenKeys = screen.reactionItems.filter((item) => item.variant !== null).map((item) => item.itemKey);
        if (JSON.stringify(screenKeys) !== JSON.stringify([key]) || JSON.stringify(selectedSubtype.map((item) => item.itemKey)) !== JSON.stringify([key])) {
          problems.push(`${where}: 화면 세부형 항목 키 [${screenKeys}] selectReactionItemsFor 의 세부형 키 [${selectedSubtype.map((item) => item.itemKey)}] 후보 c 키 ${key}`);
        }

        // (가)(나) 저장 요청
        const response = await send(result.resultId, key, value);
        if (response.status !== "saved") problems.push(`${where}: ${key} 저장 응답 ${JSON.stringify(response)}`);
        else expectedRows.push({ resultId: result.resultId, itemKey: key, value });

        // 자리를 내준 바꾸기 전 마지막 항목 키로 보내면 unknown_item 이다.
        const baseLast = pickReactionItems(reading.personality.features).at(-1);
        if (baseLast !== undefined) {
          const rejected = await send(result.resultId, baseLast.itemKey, "yes");
          if (rejected.status !== "error" || rejected.code !== "unknown_item") problems.push(`${where}: 자리를 내준 키 ${baseLast.itemKey} 응답 ${JSON.stringify(rejected)}`);
        }
      }
      // 두 로캘의 키가 같다.
    }
    if (sentKeys[a1.resultId]!.ko !== sentKeys[a1.resultId]!.en || sentKeys[a2.resultId]!.ko !== sentKeys[a2.resultId]!.en) {
      problems.push(`ko·en 항목 키가 다르다: ${JSON.stringify(sentKeys)}`);
    }

    // 저장된 행: 결과마다 정확히 1개이고 키·값이 보낸 것과 같다(같은 키에 ko·en 이 덮어 쓴다).
    const rows = await store.listReactionRows();
    for (const result of [a1, a2]) {
      const mine = rows.filter((row) => row.resultId === result.resultId);
      const want = expectedRows.filter((row) => row.resultId === result.resultId).at(-1);
      if (mine.length !== 1 || want === undefined || mine[0]?.itemKey !== want.itemKey || mine[0]?.value !== want.value) {
        problems.push(`${result.resultId}: 저장된 행 ${JSON.stringify(mine.map((row) => [row.itemKey, row.value]))} 기대 ${JSON.stringify(want)}`);
      }
    }

    // (다) 다른 브라우저(S)에는 반응 항목이 없다. (라) C 에서는 저장된 값이 보인다.
    for (const locale of LOCALES) {
      for (const { result, value } of [{ result: a1, value: "yes" }, { result: a2, value: "no" }] as const) {
        const where = `${result.resultId} ${locale}`;
        const other = await observeSubtypeScreen({ resultId: result.resultId, locale, creator: false });
        if (other.reactionItems.length !== 0) problems.push(`${where}: 다른 브라우저 반응 항목 ${other.reactionItems.length}개`);
        const reading = await buildResultReading(result.input, locale, R0());
        const c = lowestSlotSubtypeSentence(reading.personality.others);
        const view = (await readReactionItems({ resultId: result.resultId, locale, creator: true })).find((item) => item.text === c?.text);
        const ok = view !== undefined && view.savedMarks === 1 && view.yesPressed === (value === "yes") && view.noPressed === (value === "no");
        if (!ok) problems.push(`${where}: C 화면의 새 항목 상태 ${JSON.stringify(view)} 기대 저장 ${value}`);
      }
    }

    expect(problems, `어긋난 곳 ${problems.length}개(결과 아이디·로캘·보낸 키·응답)`).toEqual([]);
  });
});
