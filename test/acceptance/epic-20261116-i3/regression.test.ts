// @vitest-environment node
/**
 * TC-epic-20261116-i3-002(golden, `baseline: green`): 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 문장은 글까지 그대로이고
 * 겹침 묶음마다 첫 위치가 남으며 문장 목록 길이가 같다.
 * TC-epic-20261116-i3-003(golden, `baseline: green`): 결과·궁합·공유 그림·유형 이름·유형 페이지 메타와 두 절 밖 본문·반응 항목이 같고
 * 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다.
 *
 * 머리 단언은 TASK-0a 가 채운 값만 본다. 새 문장이나 `typePageUxKey` 출력은 견주지 않는다.
 * 기준 파일 `typePages` 는 한국어 본문만 담는다(영어 유형 페이지는 기준에 담지 않는다). 그래서 본문 대조는 한국어만 한다.
 * `after` 는 `afterRegression()` 이 파일에서 한 번 만들어 두 시험이 나눠 쓴다(렌더러는 이 에픽 support/regression-after.ts).
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, R0, SECTIONS, loadAxes, loadNarrate, sampleTypeCounts } from "../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { overlapGroups, overlapStats, positionLabel } from "../../../integration_test/acceptance/epic-20261116-i3/support/overlap";
import type { Position, Section } from "../../../integration_test/acceptance/epic-20261116-i3/support/overlap";
import { afterRegression, enableBaseRenderEnv, regressionRenderer } from "../../../integration_test/acceptance/epic-20261116-i3/support/regression-after";
import { baselineShareHashes, currentShareHashesFor, diffShareHashes } from "../../../integration_test/acceptance/epic-20261116-i4/support/acceptance-share-hash";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 300_000 });

beforeAll(() => {
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Support = typeof import("@/test-support/subtype-regression");
type Base = Awaited<ReturnType<Support["readSubtypeRegressionBase"]>>;
type MutableLists = Record<string, Record<string, Record<Section, string[]>>>;

/** 기준 사본에서 한 칸만 바꾼 값과 기준을 견줘 차이가 잡히는지 본다. 잡힌 사본 이름을 모은다. */
function expectDiffCaught(diff: (before: Base, after: Base) => readonly string[], before: Base, label: string, change: (copy: Base) => void, caught: string[]): void {
  const copy = structuredClone(before);
  change(copy);
  expect(diff(before, copy), `머리 (마): ${label} 한 칸을 바꾼 사본과 기준의 diff`).not.toEqual([]);
  caught.push(label);
}

/** 글 끝 한 글자를 바꾼다. 같은 글자면 다른 글자로 바꿔 글이 반드시 달라지게 한다. */
function flipLastChar(text: string): string {
  return text.slice(0, -1) + (text.endsWith("가") ? "나" : "가");
}

describe("바꾸기 전 커밋과의 같음", () => {
  it("TC-epic-20261116-i3-002 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 문장은 글까지 그대로이고 겹침 묶음마다 첫 위치가 남으며 문장 목록 길이가 같다", async () => {
    const { readSubtypeRegressionBase, diffTypePageFixes } = await import("@/test-support/subtype-regression");
    const { typePageSentences } = await import("../../../packages/narrate/src/subtypes/type-page-fixes");
    const { normalizeSentenceForOverlap } = await loadNarrate();
    const { TYPE_KEYS } = await loadAxes();
    const before = await readSubtypeRegressionBase();

    // 머리 (1): 기준이 로캘 둘·유형 32 키 전부를 담고 칸마다 성격·재물 문장 목록이 비어 있지 않다.
    const badCells: string[] = [];
    for (const locale of LOCALES) {
      const keys = Object.keys(before.typePageSentences[locale] ?? {});
      if (keys.length !== TYPE_KEYS.length || TYPE_KEYS.some((typeKey) => !keys.includes(typeKey))) badCells.push(`${locale}: 유형 키 ${keys.length}개가 TYPE_KEYS 와 다르다`);
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          const list = before.typePageSentences[locale]?.[typeKey]?.[section];
          if (list === undefined || list.length === 0) badCells.push(`${locale}/${typeKey}/${section}: 문장 목록이 없거나 비었다`);
        }
      }
    }
    expect(TYPE_KEYS.length, "머리 (1): TYPE_KEYS 길이").toBe(32);
    expect(badCells, "머리 (1): 기준 typePageSentences 에서 꼴이 어긋난 칸").toEqual([]);

    // 머리 (2): 정규화는 앞뒤 공백·문장부호 차이를 지운다.
    expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리 (2): 한국어 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
    expect(normalizeSentenceForOverlap(" Money, comes in. ", "en"), "머리 (2): 영어 정규화").toBe(normalizeSentenceForOverlap("Money comes in", "en"));

    // 머리 (3): 거짓 통과 방지. 기준의 문장은 모든 위치가 겹침 묶음에 들어 있어 위치 하나만 바꾸면 묶음 수가 늘지 않는다.
    // 그래서 기준 사본의 모든 위치 글을 위치마다 다른 글로 바꿔 겹침이 없는 바탕을 만들고, 거기서 위치 둘을 같은 글로 만든 사본마다 묶음이 1 늘어나는지 본다.
    const groups = await overlapGroups(before.typePageSentences);
    const unique = structuredClone(before.typePageSentences) as unknown as MutableLists;
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          unique[locale]![typeKey]![section] = unique[locale]![typeKey]![section].map((text, index) => `위치 ${locale} ${typeKey} ${section} ${index} ${text}`);
        }
      }
    }
    expect((await overlapGroups(unique)).size, "머리 (3): 위치마다 다른 글로 바꾼 바탕 사본의 겹침 묶음 수").toBe(0);
    const [first, second] = TYPE_KEYS as readonly [string, string, ...string[]];
    const textOf = (lists: MutableLists, locale: string, position: Position): string => lists[locale]![position.typeKey]![position.section][position.index]!;
    const copies: string[] = [];
    for (const locale of LOCALES) {
      const variants: [string, Position, Position][] = [
        ["다른 유형 문장으로 바꾼", { typeKey: first, section: "personality", index: 0 }, { typeKey: second, section: "personality", index: 0 }],
        ["한 장 안 두 절 문장을 같게 만든", { typeKey: first, section: "personality", index: 0 }, { typeKey: first, section: "wealth", index: 0 }],
        ["한 절 안 두 자리를 같게 만든", { typeKey: first, section: "personality", index: 0 }, { typeKey: first, section: "personality", index: 1 }],
      ];
      for (const [label, target, source] of variants) {
        const copy = structuredClone(unique);
        copy[locale]![target.typeKey]![target.section][target.index] = textOf(copy, locale, source);
        expect((await overlapGroups(copy)).size, `머리 (3): ${locale} 에서 ${label} 사본(${positionLabel(target)} ← ${positionLabel(source)})의 겹침 묶음 수`).toBe(1);
        copies.push(`${locale} ${label}`);
      }
    }
    expect(copies.length, `머리 (3): 겹침 묶음이 1 늘어난 사본 수(${copies.join(", ")})`).toBe(LOCALES.length * 3);

    // 머리 (4): 겹침 수는 단언하지 않는다. 기준의 로캘별 겹침 묶음 수·위치 수를 진단 줄로 싣는다.
    const stats = overlapStats(groups);
    console.info(`TC-002 before 겹침 진단(실패하지 않음): ${JSON.stringify(stats)}`);

    // 동작: 로캘·유형·절·자리마다 기준과 지금 판 문장을 견주고 겹치지 않던 위치와 겹침 묶음의 첫 위치를 가른다.
    const role = new Map<string, "first" | "later">();
    for (const [key, positions] of groups) {
      const locale = key.slice(0, key.indexOf("|"));
      positions.forEach((position, order) => role.set(`${locale}|${positionLabel(position)}`, order === 0 ? "first" : "later"));
    }
    const after = await afterRegression();
    const lengthMismatch: string[] = [];
    const changedKept: string[] = [];
    const changedLater: string[] = [];
    const cellMismatch: string[] = [];
    const count = { compared: 0, unique: 0, first: 0, later: 0 };
    for (const locale of LOCALES) {
      const afterKeys = Object.keys(after.typePageSentences[locale] ?? {});
      if (afterKeys.length !== TYPE_KEYS.length || TYPE_KEYS.some((typeKey) => !afterKeys.includes(typeKey))) cellMismatch.push(`${locale}: 지금 판 유형 키 ${afterKeys.length}개가 TYPE_KEYS 와 다르다`);
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          const old = before.typePageSentences[locale][typeKey][section];
          const now = typePageSentences(typeKey, section, locale);
          if (now.length !== old.length) lengthMismatch.push(`${locale}/${typeKey}/${section}: 기준 ${old.length}개 → 지금 ${now.length}개`);
          old.forEach((text, index) => {
            const label = `${locale}|${positionLabel({ typeKey, section, index })}`;
            const kind = role.get(label);
            count.compared += 1;
            if (kind === undefined) count.unique += 1;
            else count[kind] += 1;
            if (now[index] === text) return;
            const detail = `${locale}/${positionLabel({ typeKey, section, index })}: ${JSON.stringify(text)} → ${JSON.stringify(now[index])}`;
            (kind === "later" ? changedLater : changedKept).push(detail);
          });
        }
      }
    }

    // 관측 결과
    console.info(
      `TC-002 견준 위치 ${count.compared}곳(로캘 ${LOCALES.length}·유형 ${TYPE_KEYS.length}·절 ${SECTIONS.length}): 겹치지 않던 ${count.unique}곳·겹침 묶음 첫 위치 ${count.first}곳·겹침 묶음 나머지 ${count.later}곳, 지금 달라진 위치 ${changedLater.length + changedKept.length}곳(그중 겹침 묶음 나머지 ${changedLater.length}곳)`,
    );
    expect(count.compared, "견준 위치 수가 0 이 아니다").toBeGreaterThan(0);
    expect(cellMismatch, "로캘·유형 칸이 빠지거나 더해진 곳").toEqual([]);
    expect(lengthMismatch, "문장 목록 길이가 기준과 다른 로캘·유형·절").toEqual([]);
    expect(changedKept, "겹치지 않던 위치나 겹침 묶음의 첫 위치인데 글이 달라진 곳(로캘/유형/절/자리)").toEqual([]);
    expect(diffTypePageFixes(before, after), "diffTypePageFixes 가 낸 허용되지 않은 달라진 위치").toEqual([]);
  });

  it("TC-epic-20261116-i3-003 바꾸기 전과 같아야 하는 결과·궁합·공유 그림·유형 이름·유형 페이지 메타와 두 절 밖 본문·반응 항목이 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다", async () => {
    const { readSubtypeRegressionBase, diffOutsideSubtype, diffUndivided, diffUnchangedReactions, diffDividedSections, diffTypePageMeta, typePageBodyOutsideSections } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures, subtypeFixtureInputs, SUBTYPE_REGRESSION_PAIRS, countSubtypeChanges, subtypeSnapshot } = await import("@/test-support/subtype-sample");
    const { syntheticSample604, BOUNDARY_REFERENCE_TIMES, withoutGender, countTypeChanges, typeKeyCoverage, typeCoveragePasses } = await import("@/test-support/timing-sample");
    const { typeSentenceIndexOf } = await import("@/server/result-view/subtypes");
    const { TYPE_PAGE_FIXES } = await import("../../../packages/narrate/src/subtypes/type-page-fixes");
    const { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } = await loadAxes();
    const before = await readSubtypeRegressionBase();
    const fixtures = await subtypeKindFixtures();
    const sample = syntheticSample604();
    const counts = await sampleTypeCounts(sample);
    const hasUndividedInSample = counts.undivided.length > 0;
    // 공유 그림 해시는 기준 파일 칸(`shareImageSha256`)이 아니라 `share-image-baseline.json` 의 `hashes` 에서 읽는다(ADR-0053 2.3).
    const baseHashes = await baselineShareHashes();

    // 머리 (가): 개인 결과 기준이 픽스처 전부를 ko·en 으로 담는다.
    const badPersonal: string[] = [];
    for (const fixture of fixtures) {
      for (const locale of LOCALES) {
        const cell = before.personal[fixture.id]?.[locale];
        if (cell === undefined) badPersonal.push(`${fixture.id} ${locale}: 칸 없음`);
        else if (cell.typeName === "") badPersonal.push(`${fixture.id} ${locale}: typeName 이 비었다`);
        else if (Object.keys(cell.otherSections).length === 0) badPersonal.push(`${fixture.id} ${locale}: otherSections 가 비었다`);
        else if (cell.subtypeSections.personality.length === 0 || cell.subtypeSections.wealth.length === 0) badPersonal.push(`${fixture.id} ${locale}: subtypeSections 가 비었다`);
        else if (cell.reactionItems.length === 0 || cell.reactionItems.some((item) => item.itemKey === "" || item.text === "")) badPersonal.push(`${fixture.id} ${locale}: reactionItems 의 키·글이 비었다`);
        else if (!/^[0-9a-f]{64}$/.test(baseHashes[`personal.${fixture.id}.${locale}`] ?? "")) badPersonal.push(`${fixture.id} ${locale}: 공유 그림 기준 해시 꼴`);
      }
    }
    expect(fixtures.length, "머리 (가): 픽스처 수").toBeGreaterThan(0);
    expect(badPersonal, "머리 (가): 기준의 개인 결과 칸 가운데 꼴이 어긋난 곳").toEqual([]);

    // 머리 (나): 궁합 기준이 짝 전부를 담고 짝의 종류가 갖춰져 있다.
    const missingCompat = SUBTYPE_REGRESSION_PAIRS.flatMap((pair) => LOCALES.filter((locale) => before.compat[pair.id]?.[locale] === undefined).map((locale) => `${pair.id} ${locale}`));
    expect(missingCompat, "머리 (나): 기준에 없는 궁합 칸").toEqual([]);
    const inputs = new Map(subtypeFixtureInputs().map((fixture) => [fixture.id, fixture]));
    const profileOf = (id: string) => {
      const fixture = inputs.get(id);
      if (fixture === undefined) return undefined;
      return { typeKey: computeAxes(fixture.input).typeKey, subtypeCode: fixture.subtypeCode };
    };
    const pairs = SUBTYPE_REGRESSION_PAIRS.map((pair) => ({ pair, a: profileOf(pair.a), b: profileOf(pair.b) }));
    expect(pairs.filter(({ a, b }) => a === undefined || b === undefined).map(({ pair }) => pair.id), "머리 (나): 픽스처 입력에 없는 짝의 id").toEqual([]);
    expect(pairs.filter(({ a, b }) => a?.typeKey !== b?.typeKey).length, "머리 (나): 두 입력의 대유형이 다른 짝 수").toBeGreaterThanOrEqual(1);
    expect(pairs.filter(({ a, b }) => a?.typeKey === b?.typeKey && a?.subtypeCode !== b?.subtypeCode).length, "머리 (나): 대유형이 같고 세부형이 다른 짝 수").toBeGreaterThanOrEqual(1);

    // 머리 (다): 유형 페이지 기준이 32 키 전부를 담고 소축 ID·유형 키 목록이 중복 없이 19개·32개이며 기준 커밋이 있다.
    // 기준 파일은 한국어 유형 페이지 본문만 담는다.
    expect(TYPE_KEYS.filter((typeKey) => before.typePages[typeKey]?.ko === undefined), "머리 (다): 기준에 ko 유형 페이지가 없는 유형 키").toEqual([]);
    expect(new Set(before.subAxisIds).size, "머리 (다): before.subAxisIds 중복 없는 개수").toBe(19);
    expect(before.subAxisIds.length, "머리 (다): before.subAxisIds 길이").toBe(19);
    expect(new Set(before.typeKeys).size, "머리 (다): before.typeKeys 중복 없는 개수").toBe(32);
    expect(before.typeKeys.length, "머리 (다): before.typeKeys 길이").toBe(32);
    expect(before.sourceCommit, "머리 (다): before.sourceCommit 은 40자 16진수다").toMatch(/^[0-9a-f]{40}$/);

    // 머리 (라): 유형 페이지 메타 기준이 두 로캘 모두 32 키 전부를 담고 칸마다 주소·제목·설명이 비어 있지 않다.
    const badMeta: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        const entry = before.typePageMeta[locale]?.[typeKey];
        if (entry === undefined) badMeta.push(`${locale}/${typeKey}: 칸 없음`);
        else if (entry.path === "" || entry.title === "" || entry.description === "") badMeta.push(`${locale}/${typeKey}: path·title·description 중 비었다`);
      }
    }
    expect(badMeta, "머리 (라): 기준의 유형 페이지 메타 칸 가운데 꼴이 어긋난 곳").toEqual([]);

    // 머리 (마): 기준 사본에서 한 칸씩 바꾼 사본이 모두 차이로 잡힌다.
    const caught: string[] = [];
    const personalCells = fixtures.flatMap((fixture) => LOCALES.map((locale) => ({ id: fixture.id, locale })));
    const firstWithOther = personalCells.find(({ id, locale }) => Object.values(before.personal[id]?.[locale]?.otherSections ?? {}).some((list) => list.length > 0));
    const dividedFixture = fixtures.find((fixture) => fixture.kind !== "undivided");
    const undividedFixture = fixtures.find((fixture) => fixture.kind === "undivided");
    const firstPair = SUBTYPE_REGRESSION_PAIRS[0];
    expect(firstWithOther, "머리 (마): otherSections 에 문장이 있는 개인 결과 칸").toBeDefined();
    expect(dividedFixture, "머리 (마): 나눌 수 있는 대유형 픽스처").toBeDefined();
    expect(firstPair, "머리 (마): 첫 궁합 짝").toBeDefined();
    if (!hasUndividedInSample) console.info("TC-003 표본에 나눌 수 없는 대유형이 없어 undivided 갈래 사본 둘을 지나간다");
    else expect(undividedFixture, "머리 (마): 표본에 나눌 수 없는 대유형이 있는데 undivided 픽스처가 없다").toBeDefined();
    if (firstWithOther === undefined || dividedFixture === undefined || firstPair === undefined) return;

    const cellOf = (copy: Base, at: { id: string; locale: string }) => copy.personal[at.id]![at.locale]!;
    const firstCell = personalCells[0]!;
    expectDiffCaught(diffOutsideSubtype, before, "개인 otherSections 글", (copy) => {
      const section = Object.values(cellOf(copy, firstWithOther).otherSections).find((list) => list.length > 0)!;
      (section[0] as { text: string }).text += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeName", (copy) => {
      (cellOf(copy, firstCell) as { typeName: string }).typeName += "(변조)";
    }, caught);
    expect(diffShareHashes(baseHashes, { ...baseHashes, [`personal.${firstCell.id}.${firstCell.locale}`]: "0".repeat(64) }), "머리 (마): 개인 공유 그림 해시 한 칸을 바꾼 사본과 기준 해시의 diffShareHashes").not.toEqual([]);
    caught.push("공유 그림 해시");
    expectDiffCaught(diffOutsideSubtype, before, "궁합 bodyText", (copy) => {
      (copy.compat[firstPair.id]!.ko as { bodyText: string }).bodyText += "(변조)";
    }, caught);
    const dividedDiff = (a: Base, b: Base) => diffDividedSections(a, b, fixtures);
    expectDiffCaught(dividedDiff, before, "나눌 수 있는 대유형 subtypeSections 문장 글", (copy) => {
      (cellOf(copy, { id: dividedFixture.id, locale: "ko" }).subtypeSections.personality[0] as { text: string }).text += "(변조)";
    }, caught);
    if (undividedFixture !== undefined) {
      const undividedReactions = (a: Base, b: Base) => diffUnchangedReactions(a, b, fixtures);
      expectDiffCaught(undividedReactions, before, "undivided 반응 항목 키", (copy) => {
        const items = cellOf(copy, { id: undividedFixture.id, locale: "ko" }).reactionItems;
        expect(items.length, "머리 (마): undivided 픽스처의 반응 항목 수").toBeGreaterThan(0);
        (items[0] as { itemKey: string }).itemKey += "(변조)";
      }, caught);

      // 같은 칸 글의 한 글자: 고친 위치(TYPE_PAGE_FIXES)가 아닌 문장의 끝 한 글자를 바꾼다.
      const undividedTypeKey = computeAxes(undividedFixture.input).typeKey;
      const sentences = before.personal[undividedFixture.id]?.ko?.subtypeSections.personality ?? [];
      const unfixedIndex = sentences.findIndex((sentence) => {
        const at = typeSentenceIndexOf(sentence.source, "personality");
        return at === null || TYPE_PAGE_FIXES.ko[undividedTypeKey]?.personality?.[at] === undefined;
      });
      expect(unfixedIndex, "머리 (마): undivided 픽스처에서 고친 위치가 아닌 성격 문장").toBeGreaterThanOrEqual(0);
      expectDiffCaught(diffUndivided, before, "undivided subtypeSections 고친 위치 아닌 문장의 한 글자", (copy) => {
        const target = cellOf(copy, { id: undividedFixture.id, locale: "ko" }).subtypeSections.personality[unfixedIndex] as { text: string };
        target.text = flipLastChar(target.text);
      }, caught);
    }
    expectDiffCaught(diffTypePageMeta, before, "typePageMeta title", (copy) => {
      (copy.typePageMeta.ko[TYPE_KEYS[0]!] as { title: string }).title += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "subAxisIds 하나 빼기", (copy) => {
      copy.subAxisIds = copy.subAxisIds.slice(1);
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeKeys 두 자리 맞바꾸기", (copy) => {
      const keys = [...copy.typeKeys];
      [keys[0], keys[1]] = [keys[1]!, keys[0]!];
      copy.typeKeys = keys;
    }, caught);
    expect(caught.length, `머리 (마): 차이가 잡힌 사본 수(${caught.join(", ")})`).toBe(undividedFixture === undefined ? 8 : 10);

    // 유형 페이지 본문 대조는 두 절 문장을 뺀 나머지다. 빈 값이거나 문장이 남으면 대조가 거짓 통과한다.
    const emptyOutside: string[] = [];
    for (const typeKey of TYPE_KEYS) {
      const body = before.typePages[typeKey]?.ko ?? "";
      const sentences = before.typePageSentences.ko[typeKey];
      const outside = typePageBodyOutsideSections("ko", typeKey, body, sentences);
      if (outside === "" || [...sentences.personality, ...sentences.wealth].some((sentence) => sentence !== "" && outside.includes(sentence))) emptyOutside.push(typeKey);
    }
    expect(emptyOutside, "머리 (마): typePageBodyOutsideSections 가 빈 값이거나 두 절 문장이 남은 유형 키").toEqual([]);

    // 동작: 바꾼 판에서 같은 값을 만들어 기준과 견주고 기준 시각을 바꿔 가며 유형 키·세부형 코드를 본다.
    const after = await afterRegression();
    const sampleNoGender = sample.map((person) => ({ id: person.id, input: withoutGender(person.input) }));
    const subtypeChanges = await countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const subtypeChangesNoGender = await countSubtypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const typeChanges = await countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const typeChangesNoGender = await countTypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const coverage = typeKeyCoverage(sample);
    const twice = await Promise.all(
      sample.slice(0, 20).map(async ({ id, input }) => ({
        id,
        axes: [computeAxes(input), computeAxes(input)],
        snapshots: [await subtypeSnapshot(input, "ko", R0()), await subtypeSnapshot(input, "ko", R0())],
      })),
    );

    // 유형 페이지 본문 중 두 절 밖은 로캘·유형마다 기준과 같다. 두 절 문장은 각 쪽 기준에서 뺀다.
    const bodyMismatch: string[] = [];
    let bodiesCompared = 0;
    for (const typeKey of TYPE_KEYS) {
      for (const locale of LOCALES) {
        const left = before.typePages[typeKey]?.[locale];
        if (left === undefined) continue;
        bodiesCompared += 1;
        const right = after.typePages[typeKey]?.[locale];
        const leftOutside = typePageBodyOutsideSections(locale, typeKey, left, before.typePageSentences[locale][typeKey]);
        const rightOutside = right === undefined ? undefined : typePageBodyOutsideSections(locale, typeKey, right, after.typePageSentences[locale][typeKey]);
        if (leftOutside !== rightOutside) bodyMismatch.push(`${locale}/${typeKey}`);
      }
    }

    // 나눌 수 있는 대유형 결과의 반응 항목은 글까지 같다.
    const dividedReactionMismatch: string[] = [];
    for (const fixture of fixtures.filter((candidate) => candidate.kind !== "undivided")) {
      for (const locale of LOCALES) {
        if (JSON.stringify(before.personal[fixture.id]?.[locale]?.reactionItems) !== JSON.stringify(after.personal[fixture.id]?.[locale]?.reactionItems)) dividedReactionMismatch.push(`personal.${fixture.id}.${locale}.reactionItems`);
      }
    }

    // 관측 결과
    const kindCounts = (kind: string) => fixtures.filter((fixture) => fixture.kind === kind).length;
    console.info(
      `TC-003 견준 대상: 개인 픽스처 ${fixtures.length}개(subtype-trait ${kindCounts("subtype-trait")}·axis-only ${kindCounts("axis-only")}·undivided ${kindCounts("undivided")})×로캘 ${LOCALES.length}, 궁합 짝 ${SUBTYPE_REGRESSION_PAIRS.length}개, 유형 페이지 본문 ${bodiesCompared}장, 유형 페이지 메타 ${TYPE_KEYS.length * LOCALES.length}칸, 표본 ${sample.length}명(나눌 수 있는 대유형 ${counts.divided.length}·없는 대유형 ${counts.undivided.length})`,
    );
    expect(bodiesCompared, "견준 유형 페이지 본문 수가 0 이 아니다").toBeGreaterThan(0);
    expect(diffOutsideSubtype(before, after), "바꾸기 전 커밋과 달라진 자리의 경로(두 절 밖)").toEqual([]);
    expect(diffShareHashes(baseHashes, await currentShareHashesFor(Object.keys(baseHashes), await regressionRenderer())), "공유 그림 sha256 이 기준 해시와 다른 칸").toEqual([]);
    expect(bodyMismatch, "유형 페이지 본문의 두 절 밖이 기준과 다른 로캘/유형").toEqual([]);
    // 영어 유형 페이지의 title·설명은 PR #1139 가 한국어처럼 일간·별자리를 넣어 새로 썼다. 기준 파일과는 한국어만 견준다.
    expect(diffTypePageMeta(before, after).filter((path) => !path.startsWith("typePageMeta.en.")), "한국어 유형 페이지 메타가 기준과 달라진 경로").toEqual([]);
    expect(diffDividedSections(before, after, fixtures), "나눌 수 있는 대유형 성격·재물 절 문장(글·출처)이 달라진 경로").toEqual([]);
    expect(diffUndivided(before, after), "나눌 수 없는 대유형 성격·재물 절 문장이 허용 밖으로 달라진 경로").toEqual([]);
    expect(diffUnchangedReactions(before, after, fixtures), "나눌 수 없는 대유형 반응 항목이 허용 밖으로 달라진 경로").toEqual([]);
    expect(dividedReactionMismatch, "나눌 수 있는 대유형 반응 항목이 글까지 같지 않은 경로").toEqual([]);
    expect(subtypeChanges.changed, "세부형 코드나 유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(subtypeChangesNoGender.changed, "세부형 코드나 유형 키가 바뀐 id(성별 없음)").toEqual([]);
    expect(typeChanges.changed, "유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(typeChangesNoGender.changed, "유형 키가 바뀐 id(성별 없음)").toEqual([]);
    expect(coverage.withGender.size, "coverage.withGender 크기").toBe(TYPE_KEYS.length);
    expect(coverage.combined.size, "coverage.combined 크기").toBe(TYPE_KEYS.length);
    expect(typeCoveragePasses(coverage), "typeCoveragePasses(coverage)").toBe(true);
    for (const { id, axes, snapshots } of twice) {
      expect(axes[1], `${id} 의 두 computeAxes 결과`).toEqual(axes[0]);
      expect(snapshots[1], `${id} 의 두 subtypeSnapshot 결과`).toEqual(snapshots[0]);
    }
    expect([...SUB_AXIS_IDS], "지금 판의 SUB_AXIS_IDS 가 기준과 순서까지 같다").toEqual([...before.subAxisIds]);
    expect([...TYPE_KEYS], "지금 판의 TYPE_KEYS 가 기준과 순서까지 같다").toEqual([...before.typeKeys]);
    expect(SUB_AXIS_IDS.length, "SUB_AXIS_IDS 길이").toBe(19);
    expect(TYPE_KEYS.length, "TYPE_KEYS 길이").toBe(32);
  });
});
