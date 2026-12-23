// @vitest-environment node
/**
 * TC-epic-20261116-006(integration): 반응 항목이 3~4개이고 성격 특징에 세부형 문장이 있는 결과는 지금 규칙이 고른 것에 세부형 문장이 없을 때만
 * 마지막 자리가 가장 앞선 세부형 문장으로 바뀐다. 세부형 항목은 세부형 코드 키로 저장된다.
 * 성격 특징에 세부형 문장이 없는 결과는 바꾸기 전과 같다.
 *
 * 머리 단언은 시험 몸체 첫머리에서 부른다. F 머리 단언 `ITEM_KEY_PATTERN` 에 맞는 세부형 항목 키 `diffUnchangedReactions` 거짓 통과 방지다.
 * 갈래와 「가장 앞선 세부형 문장」은 시험이 `features` 를 직접 훑어 낸다(`subtypeResultKindOf` 로 같은 값을 다시 만들어 견주지 않는다).
 *
 * 본문은 표본 604명과 F 결과를 모두 본 뒤 확인 묶음마다 어긋난 곳을 모아 단언 하나로 견준다.
 * 묶음마다 어긋난 곳 수와 갈래별 견준 픽스처 수가 그 단언의 메시지에 함께 남는다. 첫 어긋난 묶음은 묶음 순서로 정한다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seedFixtureResults, type FixtureKind } from "./support/fixture-results";
import { LOCALES, R0, loadAxes, loadNarrate, sampleTypeCounts } from "./support/heads";
import { afterRegression, enableBaseRenderEnv } from "./support/regression-after";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 900_000, hookTimeout: 300_000 });

beforeAll(() => {
  enableBaseRenderEnv();
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261116-006-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Group = "count" | "subIdx" | "subtypeItem" | "lastSlot" | "itemKey" | "unchanged" | "kindCounts" | "diffUnchanged" | "screenKeys" | "screenBase" | "save" | "observe";

const GROUP_TITLE: Record<Group, string> = {
  count: "반응 항목 수가 3~4개가 아니거나 지금 규칙·바꾸기 전 규칙의 수와 다른 표본",
  subIdx: "특징의 세부형 문장 자리가 바꾸기 전 대유형 판정 자리와 다른 표본(나눌 수 없는 대유형은 세부형 자리가 없어야 한다)",
  subtypeItem: "성격 특징에 세부형 문장이 없거나 있는데 반응 항목에 세부형 항목이 없는 표본",
  lastSlot: "마지막 자리 밖이 달라졌거나 마지막 항목이 가장 앞선 세부형 문장이 아닌 표본",
  itemKey: "세부형 항목 키가 꼴·세부형 코드·바꾸기 전 키와의 차이를 지키지 않는 표본",
  unchanged: "세부형 문장이 없는 표본의 반응 항목이 바꾸기 전과 다른 곳",
  kindCounts: "subtypeKindCounts 의 갈래별 수가 시험이 직접 센 수와 다른 곳",
  diffUnchanged: "diffUnchangedReactions 가 낸 달라진 자리",
  screenKeys: "화면 반응 항목이 결과 읽기의 반응 항목과 다르거나 ko·en 항목 키가 다른 픽스처",
  screenBase: "세부형 문장이 없는 픽스처의 화면 반응 항목이 기준 파일과 다른 곳",
  save: "subtype-trait 픽스처의 세부형 항목 맞다 저장이 saved 로 끝나지 않은 곳",
  observe: "화면 관측이 던진 곳",
};

const GROUP_ORDER = Object.keys(GROUP_TITLE) as Group[];

interface Item {
  itemKey: string;
  text: string;
}
const sameItems = (left: readonly Item[], right: readonly Item[]): boolean => JSON.stringify(left.map(({ itemKey, text }) => [itemKey, text])) === JSON.stringify(right.map(({ itemKey, text }) => [itemKey, text]));
const sameList = (left: readonly string[], right: readonly string[]): boolean => JSON.stringify(left) === JSON.stringify(right);

describe("반응 항목 고르기", () => {
  it("TC-epic-20261116-006 반응 항목이 3~4개이고 성격 특징에 세부형 문장이 있는 결과는 지금 규칙이 고른 것에 세부형 문장이 없을 때만 마지막 자리가 가장 앞선 세부형 문장으로 바뀌며 세부형 항목은 세부형 코드 키로 저장되고 성격 특징에 세부형 문장이 없는 결과는 바꾸기 전과 같다", async () => {
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const { subtypeKindCounts } = await import("@/test-support/subtype-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { ITEM_KEY_PATTERN, itemKeyOf, pickReactionItems, selectReactionItems } = await import("@/server/result-view/reaction-items");
    const { SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM, isTypeSentenceItemKey, isTypeSentenceSource } = await import("@/server/result-view/subtypes");
    const { reactionItemKeysOf } = await import("@/server/result-view/timing-item");
    const { readSubtypeRegressionBase, diffUnchangedReactions } = await import("@/test-support/subtype-regression");
    const { computeAxes } = await loadAxes();
    const { sharedTypeSentences, typePageSentences } = await loadNarrate();

    // 머리: F 머리 단언
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const set = await seedFixtureResults(resetFixtureDb());
    await expectFixtureHead(set);

    // 머리: 세부형 항목 키가 ITEM_KEY_PATTERN 에 맞는다.
    expect(SUBTYPE_SENTENCE_CODES.length, "머리: SUBTYPE_SENTENCE_CODES 가 비어 있지 않다").toBeGreaterThan(0);
    const sampleKey = itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: SUBTYPE_SENTENCE_CODES[0]!, slot: 0 });
    expect(ITEM_KEY_PATTERN.test(sampleKey), `머리: 세부형 항목 키 ${sampleKey} 가 ITEM_KEY_PATTERN 에 맞는다`).toBe(true);

    // 머리: diffUnchangedReactions 가 거짓 통과하지 않는다. 픽스처 한 칸의 반응 항목 글 하나만 바꾼 사본은 차이로 잡힌다.
    // 이 함수는 나눌 수 없는 대유형 픽스처만 본다(ADR-0045 2.6 의 1). 표에 그런 유형이 없으면 axis-only 픽스처의 갈래 이름만 바꾼 목록을 넘겨 견줌이 살아 있는지 본다.
    const before = await readSubtypeRegressionBase();
    const undividedFixture = set.fixtures.find((fixture) => fixture.kind === "undivided");
    const probeFixture = undividedFixture ?? set.fixtures.find((fixture) => fixture.kind === "axis-only");
    expect(probeFixture, "머리: 글을 바꿔 볼 픽스처").toBeDefined();
    const probeFixtures = set.fixtures.map((fixture) => (fixture.id === probeFixture!.id ? { ...fixture, kind: "undivided" as const } : fixture));
    const tampered = structuredClone(before);
    const firstItem = tampered.personal[probeFixture!.id]?.ko?.reactionItems[0] as { text: string } | undefined;
    expect(firstItem, `머리: ${probeFixture!.id} 기준의 ko 반응 항목`).toBeDefined();
    firstItem!.text += "(변조)";
    expect(diffUnchangedReactions(before, structuredClone(before), probeFixtures), "머리: 바꾸지 않은 사본과 기준의 diffUnchangedReactions").toEqual([]);
    expect(diffUnchangedReactions(before, tampered, probeFixtures), "머리: 반응 항목 글 하나를 바꾼 사본과 기준의 diffUnchangedReactions").not.toEqual([]);

    const problems = Object.fromEntries(GROUP_ORDER.map((group) => [group, [] as string[]])) as Record<Group, string[]>;

    // 표본 604명: 결과 읽기 둘과 시험이 직접 훑은 자리 번호로 견준다.
    const sample = syntheticSample604();
    const { count } = await sampleTypeCounts(sample);
    const own = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
    for (const { id, input } of sample) {
      const typeKey = computeAxes(input).typeKey;
      const divided = (count[typeKey] ?? 0) >= 2;
      const reading = await buildResultReading(input, "ko", R0());
      const plain = await buildResultReading(input, "ko", R0(), { subtypeSentences: false });
      const features = reading.personality.features;
      const base = pickReactionItems(features);
      const sel = selectReactionItems(features);
      const plainBase = pickReactionItems(plain.personality.features);

      const subIdx = features.flatMap((sentence, index) => (sentence.source.system === SUBTYPE_SYSTEM ? [index] : []));
      const typeIdx = plain.personality.features.flatMap((sentence, index) => (isTypeSentenceSource(sentence.source, "personality") ? [index] : []));
      const first = subIdx[0] === undefined ? undefined : features[subIdx[0]];

      if (sel.length < 3 || sel.length > 4 || sel.length !== base.length || sel.length !== plainBase.length) problems.count.push(`${id}: sel ${sel.length}·base ${base.length}·바꾸기 전 ${plainBase.length}`);
      const expectedSub = divided ? typeIdx : [];
      if (!sameList(subIdx.map(String), expectedSub.map(String))) problems.subIdx.push(`${id}(${divided ? "나눌 수 있음" : "나눌 수 없음"}): 세부형 자리 [${subIdx}] 바꾸기 전 판정 자리 [${typeIdx}]`);

      if (first !== undefined) {
        own["subtype-trait"] += 1;
        const subItems = sel.filter((item) => item.source.system === SUBTYPE_SYSTEM);
        if (subItems.length === 0) problems.subtypeItem.push(`${id}: 성격 특징에 세부형 문장이 있는데 반응 항목에 세부형 항목이 0개`);
        if (base.some((item) => item.source.system === SUBTYPE_SYSTEM)) {
          if (!sameItems(sel, base)) problems.lastSlot.push(`${id}: 지금 규칙이 세부형 항목을 골랐는데 sel 이 base 와 다르다`);
        } else {
          const last = sel[sel.length - 1];
          const baseLast = base[base.length - 1];
          const lastOk = last !== undefined && last.itemKey === itemKeyOf(first.source) && last.text === first.text;
          const baseLastGone = baseLast !== undefined && !sel.some((item) => item.itemKey === baseLast.itemKey);
          if (!sameItems(sel.slice(0, -1), base.slice(0, -1)) || !lastOk || !baseLastGone) problems.lastSlot.push(`${id}: 마지막 자리 밖이 base 와 다르거나 마지막이 가장 앞선 세부형 문장이 아니다`);
        }
        for (const item of subItems) {
          const at = features.findIndex((sentence) => itemKeyOf(sentence.source) === item.itemKey);
          const plainSentence = at >= 0 ? plain.personality.features[at] : undefined;
          const oldKey = plainSentence === undefined ? undefined : itemKeyOf(plainSentence.source);
          const keyOk = ITEM_KEY_PATTERN.test(item.itemKey) && item.itemKey.startsWith(`${SUBTYPE_SYSTEM}:${reading.subtype.code}:`);
          const oldOk = oldKey !== undefined && oldKey !== item.itemKey && isTypeSentenceItemKey(oldKey, "personality");
          if (!keyOk || !oldOk) problems.itemKey.push(`${id}: 항목 키 ${item.itemKey}(코드 '${reading.subtype.code}') 바꾸기 전 키 ${oldKey}`);
        }
      } else {
        own[divided ? "axis-only" : "undivided"] += 1;
        const subItems = sel.filter((item) => item.source.system === SUBTYPE_SYSTEM);
        // 나눌 수 있는 대유형(axis-only)은 마지막 특징 자리(끝에서 둘째)만 새 규칙이 바꾸므로 그 자리를 뺀 키 목록으로 견준다.
        const withoutNewSlot = (keys: readonly string[]) => (divided ? keys.filter((_, index) => index !== keys.length - 2) : keys);
        const sameKeys = sameList(withoutNewSlot(reactionItemKeysOf(reading)), withoutNewSlot(reactionItemKeysOf(plain)));
        // 나눌 수 없는 대유형은 유형 문장이 유형 페이지 문장을 따른다(epic-20261116-i2 TC-005). 그 항목은 같은 순번의 유형 페이지 문장을 기대한다.
        // 순번은 바꾸기 전 글이 공용 유형 문장의 몇 번째인지로 정한다. 나머지 항목과 axis-only 는 바꾸기 전 글 그대로다.
        const expectedItems = plainBase.map(({ itemKey, text }) => {
          if (divided || !isTypeSentenceItemKey(itemKey, "personality")) return { itemKey, text };
          const at = sharedTypeSentences(typeKey, "personality", "ko").indexOf(text);
          return { itemKey, text: typePageSentences(typeKey, "personality", "ko")[at] ?? `공용 유형 문장에 없는 글: ${text}` };
        });
        if (!sameItems(sel, expectedItems) || subItems.length > 0 || !sameKeys) problems.unchanged.push(`${id}: sel 이 바꾸기 전 항목과 다르거나 세부형 항목 ${subItems.length}개 키 목록 같음 ${sameKeys}`);
      }
    }

    // 표본에 성격 특징에 세부형 문장이 있는 결과가 1명 이상이어야 한다. 갈래별 수는 시험이 직접 센 값과 견준다.
    if (own["subtype-trait"] < 1) problems.subtypeItem.push(`표본에 성격 특징에 세부형 문장이 있는 결과가 ${own["subtype-trait"]}명이다`);
    const reported = await subtypeKindCounts(sample);
    if (reported["subtype-trait"] !== own["subtype-trait"] || reported["axis-only"] !== own["axis-only"] || reported.undivided !== own.undivided) {
      problems.kindCounts.push(`subtypeKindCounts ${JSON.stringify(reported)} 시험이 직접 센 수 ${JSON.stringify(own)}`);
    }

    // F 결과: 화면 반응 항목과 결과 읽기와 기준 파일을 견준다.
    const after = await afterRegression();
    problems.diffUnchanged.push(...diffUnchangedReactions(before, after, set.fixtures));

    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    const { handleReactionRequest } = await import("@/server/reactions/handle-reaction");
    const { createMemoryReactionStore } = await import("@/server/reactions/memory-reaction-store");
    const { creatorCookieHeader, getCreatorCheck } = await import("@/server/result-view/creator-check");
    const { getResultReadingSource } = await import("@/server/result-view/result-reading-source");

    const compared: Record<FixtureKind, Set<string>> = { "subtype-trait": new Set(), "axis-only": new Set(), undivided: new Set() };
    for (const result of set.results) {
      const where = (locale: string) => `${result.resultId}(${result.origin} ${result.kind}) ${locale}`;
      const keysByLocale: Record<string, readonly string[]> = {};
      let koItems: readonly { itemKey: string; text: string }[] = [];
      for (const locale of LOCALES) {
        const reading = await buildResultReading(result.input, locale, R0());
        keysByLocale[locale] = reactionItemKeysOf(reading);
        let items: readonly { itemKey: string; text: string }[];
        try {
          items = (await observeSubtypeScreen({ resultId: result.resultId, locale, creator: true })).reactionItems;
        } catch (error) {
          problems.observe.push(`${where(locale)}: ${error instanceof Error ? error.message : String(error)}`);
          continue;
        }
        if (locale === "ko") koItems = items;
        const selected = selectReactionItems(reading.personality.features);
        // axis-only 는 마지막 특징 자리만 새 규칙이 바꾸므로 그 자리를 뺀 앞 항목들을 견준다(항목 수는 같다).
        const compareCount = result.kind === "axis-only" ? selected.length - 1 : selected.length;
        if (!sameList(items.map((item) => item.itemKey), reactionItemKeysOf(reading)) || !sameItems(items.slice(0, compareCount), selected.slice(0, compareCount))) {
          problems.screenKeys.push(`${where(locale)}: 화면 항목 키 [${items.map((item) => item.itemKey)}] 결과 읽기 키 [${reactionItemKeysOf(reading)}]`);
        }
        if (result.kind !== "subtype-trait") {
          const baseItems = before.personal[result.inputId]?.[locale]?.reactionItems ?? [];
          // axis-only 는 끝에서 둘째(마지막 특징 자리)만 다르다. 그 자리를 뺀 항목 수와 나머지 항목이 기준과 같다.
          const outsideNewSlot = (list: readonly Item[]) => (result.kind === "axis-only" ? list.filter((_, index) => index !== list.length - 2) : list);
          if (items.length !== baseItems.length || !sameItems(outsideNewSlot(items), outsideNewSlot(baseItems))) problems.screenBase.push(`${where(locale)}: 화면 항목 ${items.length}개 기준 ${baseItems.length}개`);
        }
      }
      if (!sameList(keysByLocale.ko ?? [], keysByLocale.en ?? [])) problems.screenKeys.push(`${result.resultId}: ko·en reactionItemKeysOf 가 다르다`);
      compared[result.kind].add(result.inputId);

      if (result.kind === "subtype-trait") {
        const target = koItems.find((item) => item.itemKey.startsWith(`${SUBTYPE_SYSTEM}:`));
        if (target === undefined) {
          problems.save.push(`${result.resultId}(${result.origin}): 화면 반응 항목에 세부형 항목이 없어 저장 요청을 보낼 수 없다`);
          continue;
        }
        const cookie = await creatorCookieHeader([result.resultId]);
        const request = new Request("http://localhost/api/result-reactions", {
          method: "POST",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({ resultId: result.resultId, itemKey: target.itemKey, op: "save", value: "yes" }),
        });
        const response = await handleReactionRequest(request, { store: createMemoryReactionStore(), clock: { now: () => R0() }, creators: getCreatorCheck(), readings: getResultReadingSource() });
        if (response.status !== "saved") problems.save.push(`${result.resultId}(${result.origin}): ${target.itemKey} 저장 응답 ${JSON.stringify(response)}`);
      }
    }

    const counts = `표본 갈래 ${JSON.stringify(own)}. 견준 픽스처 수 subtype-trait ${compared["subtype-trait"].size}(화면·저장) / axis-only ${compared["axis-only"].size}(기준 대조) / undivided ${compared.undivided.size}(기준 대조)`;
    console.log(`TC-epic-20261116-006 ${counts}`);
    expect(compared["subtype-trait"].size, "subtype-trait 갈래 견준 픽스처 수").toBeGreaterThan(0);
    expect(compared["axis-only"].size, "axis-only 갈래 견준 픽스처 수").toBeGreaterThan(0);
    // 나눌 수 없는 대유형이 표본에 하나도 없을 때만 undivided 갈래가 견줄 것 없이 지나간다.
    if (own.undivided > 0) expect(compared.undivided.size, "undivided 갈래 견준 픽스처 수").toBeGreaterThan(0);

    // 묶음마다 어긋난 곳 수를 한 메시지에 모은다. 실패가 한 건이라 출력이 짧고 모든 묶음의 결과가 한 화면에 남는다.
    const failed = GROUP_ORDER.filter((group) => problems[group].length > 0);
    const perGroup = GROUP_ORDER.map((group) => `${group} ${problems[group].length}`).join(" / ");
    const firstFailed = failed[0];
    const detail = firstFailed === undefined ? "" : `첫 어긋난 묶음 ${firstFailed}(${GROUP_TITLE[firstFailed]}) 앞 둘: ${problems[firstFailed].slice(0, 2).join(" | ")}`;
    expect(failed.length, `${counts}. 묶음별 어긋난 곳 수: ${perGroup}. ${detail}`).toBe(0);
  });
});
