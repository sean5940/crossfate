// @vitest-environment node
/**
 * TC-epic-20261116-i4-002(golden, `baseline: green`): 기준 파일과 견줘 나눌 수 있는 대유형 결과·궁합·유형 이름·유형 페이지 메타와 Key 목록·반응 항목이 같고
 * 기준 시각 셋으로 두 번씩 계산해도 유형 키·세부형 코드 변화가 0이며 소축 ID·유형 키 32가 그대로다.
 *
 * 머리 단언은 TASK-0a 가 채운 기준 파일 값만 본다. 새 문장은 견주지 않는다.
 * 나눌 수 없는 대유형 결과의 문장·반응 항목 글은 유형 페이지 문장으로 바뀔 때만 달라질 수 있다(ADR-0053 2.2).
 * 기준 파일 `typePages` 는 한국어 본문만 담는다. `after` 는 `afterRegression()` 이 파일에서 한 번 만들어 시험들이 나눠 쓴다.
 * 공유 그림 해시는 환경이 기준과 같을 때만 견준다. 다르면 그 시험만 진단을 내고 넘어간다(엄격한 견줌은 TC-003).
 */

import { execFileSync } from "node:child_process";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, R0, REPO_ROOT, SECTIONS, loadAxes, loadAxesSubtypes, loadTypePageFixes, sampleTypeCounts } from "./support/regression-heads";
import { afterRegression, enableBaseRenderEnv } from "./support/regression-after";
import { collectUndividedReactionChanges, collectUndividedSentenceChanges, diffDividedReactionTexts, diffReactionKeys } from "./support/regression-diffs";
import { currentShareImageHashes } from "./support/share-image";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 900_000, hookTimeout: 900_000 });

beforeAll(() => {
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Support = typeof import("@/test-support/subtype-regression");
type Base = Awaited<ReturnType<Support["readSubtypeRegressionBase"]>>;

/** 시험마다 같은 기준·픽스처·표본을 읽는다. 파일마다 한 번만 만든다. */
let contextMemo: Promise<{
  before: Base;
  fixtures: Awaited<ReturnType<(typeof import("@/test-support/subtype-sample"))["subtypeKindFixtures"]>>;
  sample: ReturnType<(typeof import("@/test-support/timing-sample"))["syntheticSample604"]>;
}> | undefined;
function context() {
  contextMemo ??= (async () => {
    const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    return { before: await readSubtypeRegressionBase(), fixtures: await subtypeKindFixtures(), sample: syntheticSample604() };
  })();
  return contextMemo;
}

/** 기준 사본에서 한 칸만 바꾼 값과 기준을 견줘 차이가 잡히는지 본다. 잡힌 사본 이름을 모은다. */
function expectDiffCaught(diff: (before: Base, after: Base) => readonly string[], before: Base, label: string, change: (copy: Base) => void, caught: string[]): void {
  const copy = structuredClone(before);
  change(copy);
  expect(diff(before, copy), `머리 (마): ${label} 한 칸을 바꾼 사본과 기준의 diff`).not.toEqual([]);
  caught.push(label);
}

/** 나눌 수 없는 유형이 표에 있으면 견준 수가 1 이상이어야 하고 표에 하나도 없으면 0 이어야 한다. */
function expectUndividedCount(count: number, specHasNull: boolean, label: string): void {
  if (specHasNull) expect(count, `${label}: 표에 나눌 수 없는 유형이 있으면 0 이 아니다`).toBeGreaterThan(0);
  else expect(count, `${label}: 표에 나눌 수 없는 유형이 없으면 0 이다`).toBe(0);
}

/** `SUBTYPE_SPEC` 이 null 인 유형이 하나라도 있는지 본다. */
async function specHasUndivided(): Promise<boolean> {
  const { SUBTYPE_SPEC } = await loadAxesSubtypes();
  return Object.values(SUBTYPE_SPEC).some((spec) => spec === null);
}

describe("기준 파일과의 같음", () => {
  it("TC-epic-20261116-i4-002 머리: 기준 파일 칸이 갖춰져 있고 한 칸씩 바꾼 사본 아홉 가지가 모두 차이로 잡힌다", async () => {
    const { SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const { BOUNDARY_REFERENCE_TIMES } = await import("@/test-support/timing-sample");
    const { diffOutsideSubtype, diffDividedSections, diffTypePageMeta, diffTypePageUxKeys } = await import("@/test-support/subtype-regression");
    const { TYPE_KEYS, computeAxes } = await loadAxes();
    const { SUBTYPE_SPEC } = await loadAxesSubtypes();
    const { before, fixtures, sample } = await context();

    // 머리 (가): 기준 커밋이 40자 16진수이고 저장소에 있다.
    expect(before.sourceCommit, "머리 (가): before.sourceCommit 은 40자 16진수다").toMatch(/^[0-9a-f]{40}$/);
    let commitFound = true;
    try {
      execFileSync("git", ["-c", "safe.directory=*", "cat-file", "-e", `${before.sourceCommit}^{commit}`], { cwd: REPO_ROOT, stdio: "ignore" });
    } catch {
      commitFound = false;
    }
    expect(commitFound, `머리 (가): git cat-file -e ${before.sourceCommit} 이 성공한다`).toBe(true);

    // 머리 (나): 개인 결과 기준이 F 의 id 전부를 ko·en 으로 담고 칸마다 이름·문장·반응 항목이 비어 있지 않다. 궁합 기준이 짝 전부를 ko·en 으로 담는다.
    const badPersonal: string[] = [];
    for (const fixture of fixtures) {
      for (const locale of LOCALES) {
        const cell = before.personal[fixture.id]?.[locale];
        if (cell === undefined) badPersonal.push(`${fixture.id} ${locale}: 칸 없음`);
        else if (cell.typeName === "") badPersonal.push(`${fixture.id} ${locale}: typeName 이 비었다`);
        else if (Object.keys(cell.otherSections).length === 0) badPersonal.push(`${fixture.id} ${locale}: otherSections 가 비었다`);
        else if (cell.subtypeSections.personality.length === 0 || cell.subtypeSections.wealth.length === 0) badPersonal.push(`${fixture.id} ${locale}: subtypeSections 가 비었다`);
        else if (cell.reactionItems.length === 0 || cell.reactionItems.some((item) => item.itemKey === "" || item.text === "")) badPersonal.push(`${fixture.id} ${locale}: reactionItems 의 키·글이 비었다`);
      }
    }
    expect(fixtures.length, "머리 (나): 픽스처 수").toBeGreaterThan(0);
    expect(badPersonal, "머리 (나): 기준의 개인 결과 칸 가운데 꼴이 어긋난 곳").toEqual([]);
    const badCompat = SUBTYPE_REGRESSION_PAIRS.flatMap((pair) =>
      LOCALES.filter((locale) => (before.compat[pair.id]?.[locale]?.bodyText ?? "") === "").map((locale) => `${pair.id} ${locale}`),
    );
    expect(SUBTYPE_REGRESSION_PAIRS.length, "머리 (나): 궁합 짝 수").toBeGreaterThan(0);
    expect(badCompat, "머리 (나): 기준에 없거나 본문이 빈 궁합 칸").toEqual([]);

    // 머리 (다): 유형 페이지 메타·Key 목록이 두 로캘 모두 32 키 전부를 담고 소축 ID·유형 키가 중복 없이 19개·32개다.
    const badPage: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        const entry = before.typePageMeta[locale]?.[typeKey];
        if (entry === undefined) badPage.push(`typePageMeta ${locale}/${typeKey}: 칸 없음`);
        else if (entry.path === "" || entry.title === "" || entry.description === "") badPage.push(`typePageMeta ${locale}/${typeKey}: path·title·description 중 비었다`);
        const keys = before.typePageUxKeys[locale]?.[typeKey];
        if (keys === undefined || keys.length === 0) badPage.push(`typePageUxKeys ${locale}/${typeKey}: 목록이 없거나 비었다`);
      }
    }
    expect(TYPE_KEYS.length, "머리 (다): TYPE_KEYS 길이").toBe(32);
    expect(badPage, "머리 (다): 기준의 유형 페이지 메타·Key 목록 가운데 꼴이 어긋난 곳").toEqual([]);
    expect(new Set(before.subAxisIds).size, "머리 (다): before.subAxisIds 중복 없는 개수").toBe(19);
    expect(before.subAxisIds.length, "머리 (다): before.subAxisIds 길이").toBe(19);
    expect(new Set(before.typeKeys).size, "머리 (다): before.typeKeys 중복 없는 개수").toBe(32);
    expect(before.typeKeys.length, "머리 (다): before.typeKeys 길이").toBe(32);

    // 머리 (라): 기준 시각 셋이 서로 다르다.
    expect(new Set(BOUNDARY_REFERENCE_TIMES.map((time) => time.getTime())).size, "머리 (라): BOUNDARY_REFERENCE_TIMES 서로 다른 시각 수").toBe(3);

    // 나눌 수 있는·없는 대유형 가르기: 표본 유형별 인원이 SUBTYPE_SPEC 과 같다. 표에 나눌 수 없는 유형이 있으면 F 에 두 갈래가 모두 있다.
    const counts = await sampleTypeCounts(sample);
    const specNull = TYPE_KEYS.filter((typeKey) => SUBTYPE_SPEC[typeKey] === null);
    expect([...counts.undivided], "머리: 표본에서 1명인 유형 키가 SUBTYPE_SPEC 이 null 인 유형 키와 같다").toEqual([...specNull]);
    expect([...counts.divided], "머리: 표본에서 2명 이상인 유형 키가 SUBTYPE_SPEC 이 있는 유형 키와 같다").toEqual(TYPE_KEYS.filter((typeKey) => SUBTYPE_SPEC[typeKey] !== null));
    const kindMismatch = fixtures.filter((fixture) => (SUBTYPE_SPEC[computeAxes(fixture.input).typeKey] === null) !== (fixture.kind === "undivided")).map((fixture) => fixture.id);
    expect(kindMismatch, "머리: 갈래가 undivided 인 픽스처와 SUBTYPE_SPEC 이 null 인 유형이 어긋난 픽스처 id").toEqual([]);
    const dividedFixture = fixtures.find((fixture) => fixture.kind !== "undivided");
    expect(dividedFixture, "머리: F 의 나눌 수 있는 대유형 결과").toBeDefined();
    expectUndividedCount(fixtures.filter((fixture) => fixture.kind === "undivided").length, specNull.length > 0, "머리: F 의 나눌 수 없는 대유형 결과 수");
    if (dividedFixture === undefined) return;

    // 머리 (마): 기준 사본에서 한 칸씩만 바꾼 사본 아홉 가지가 각각 빈 목록이 아닌 diff 를 낸다.
    const caught: string[] = [];
    const cellOf = (copy: Base, id: string, locale: string) => copy.personal[id]![locale]!;
    const firstCell = { id: fixtures[0]!.id, locale: "ko" };
    const firstPair = SUBTYPE_REGRESSION_PAIRS[0]!;
    const dividedSections = (a: Base, b: Base) => diffDividedSections(a, b, fixtures);
    const dividedReactions = (a: Base, b: Base) => diffDividedReactionTexts(a, b, fixtures);
    expectDiffCaught(dividedSections, before, "나눌 수 있는 대유형 결과 문장", (copy) => {
      (cellOf(copy, dividedFixture.id, "ko").subtypeSections.personality[0] as { text: string }).text += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeName", (copy) => {
      (cellOf(copy, firstCell.id, firstCell.locale) as { typeName: string }).typeName += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "궁합 본문", (copy) => {
      (copy.compat[firstPair.id]!.ko as { bodyText: string }).bodyText += "(변조)";
    }, caught);
    expectDiffCaught(diffReactionKeys, before, "반응 항목 키", (copy) => {
      (cellOf(copy, firstCell.id, firstCell.locale).reactionItems[0] as { itemKey: string }).itemKey += "(변조)";
    }, caught);
    expectDiffCaught(dividedReactions, before, "나눌 수 있는 대유형 결과의 반응 항목 글", (copy) => {
      (cellOf(copy, dividedFixture.id, "ko").reactionItems[0] as { text: string }).text += "(변조)";
    }, caught);
    expectDiffCaught(diffTypePageMeta, before, "typePageMeta.title", (copy) => {
      (copy.typePageMeta.ko[TYPE_KEYS[0]!] as { title: string }).title += "(변조)";
    }, caught);
    expectDiffCaught(diffTypePageUxKeys, before, "typePageUxKeys 값", (copy) => {
      (copy.typePageUxKeys.ko[TYPE_KEYS[0]!] as string[])[0] += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "subAxisIds 하나 빼기", (copy) => {
      copy.subAxisIds = copy.subAxisIds.slice(1);
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeKeys 두 자리 맞바꾸기", (copy) => {
      const keys = [...copy.typeKeys];
      [keys[0], keys[1]] = [keys[1]!, keys[0]!];
      copy.typeKeys = keys;
    }, caught);
    expect(caught.length, `머리 (마): 차이가 잡힌 사본 수(${caught.join(", ")})`).toBe(9);
  });

  it("TC-epic-20261116-i4-002 나눌 수 있는 대유형 결과·궁합·유형 이름·유형 페이지 메타와 Key 목록·반응 항목이 기준과 같다", async () => {
    const { diffOutsideSubtype, diffUndivided, diffUnchangedReactions, diffDividedSections, diffTypePageMeta, diffTypePageUxKeys } = await import("@/test-support/subtype-regression");
    const { SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const { TYPE_KEYS } = await loadAxes();
    const { before, fixtures } = await context();
    const after = await afterRegression();

    // 견준 수: 갈래마다 개인 결과 칸 수·문장 수·반응 항목 수를 세어 보고서 진단 줄로 낸다.
    const tally = (pick: (kind: string) => boolean) => {
      const own = fixtures.filter((fixture) => pick(fixture.kind));
      const cells = own.flatMap((fixture) => LOCALES.map((locale) => before.personal[fixture.id]![locale]!));
      return {
        fixtures: own.length,
        results: cells.length,
        sentences: cells.reduce((sum, cell) => sum + cell.subtypeSections.personality.length + cell.subtypeSections.wealth.length + Object.values(cell.otherSections).reduce((inner, list) => inner + list.length, 0), 0),
        reactions: cells.reduce((sum, cell) => sum + cell.reactionItems.length, 0),
      };
    };
    const divided = tally((kind) => kind !== "undivided");
    const undivided = tally((kind) => kind === "undivided");
    console.info(
      `TC-002 견준 수: 나눌 수 있는 대유형 개인 결과 ${divided.results}건(픽스처 ${divided.fixtures}개×로캘 ${LOCALES.length}, 문장 ${divided.sentences}개, 반응 항목 ${divided.reactions}개), 나눌 수 없는 대유형 개인 결과 ${undivided.results}건(픽스처 ${undivided.fixtures}개×로캘 ${LOCALES.length}, 문장 ${undivided.sentences}개, 반응 항목 ${undivided.reactions}개), 궁합 ${SUBTYPE_REGRESSION_PAIRS.length}짝×로캘 ${LOCALES.length}, 유형 페이지 메타 ${TYPE_KEYS.length * LOCALES.length}칸, Key 목록 ${TYPE_KEYS.length * LOCALES.length}장`,
    );
    expect(divided.results, "견준 나눌 수 있는 대유형 개인 결과 수가 0 이 아니다").toBeGreaterThan(0);
    expectUndividedCount(undivided.results, await specHasUndivided(), "견준 나눌 수 없는 대유형 개인 결과 수");

    expect(diffOutsideSubtype(before, after), "기준과 달라진 경로(유형 이름·두 절 밖 문장·궁합 본문·유형 페이지 본문·소축 ID·유형 키)").toEqual([]);
    expect(diffDividedSections(before, after, fixtures), "나눌 수 있는 대유형 결과의 성격·재물 절 문장(글·출처)이 달라진 경로").toEqual([]);
    expect(diffUndivided(before, after), "나눌 수 없는 대유형 결과의 성격·재물 절 문장이 허용 밖으로 달라진 경로").toEqual([]);
    expect(diffUnchangedReactions(before, after, fixtures), "나눌 수 없는 대유형 결과의 반응 항목이 허용 밖으로 달라진 경로").toEqual([]);
    expect(diffReactionKeys(before, after), "반응 항목 키·개수·순서가 달라진 개인 결과").toEqual([]);
    expect(diffDividedReactionTexts(before, after, fixtures), "나눌 수 있는 대유형 결과의 반응 항목이 글까지 같지 않은 경로").toEqual([]);
    expect(diffTypePageMeta(before, after), "유형 페이지 메타(주소·제목·설명)가 기준과 달라진 경로").toEqual([]);
    expect(diffTypePageUxKeys(before, after), "유형 페이지 data-ux-key 목록(나온 순서)이 기준과 달라진 유형").toEqual([]);
  });

  it("TC-epic-20261116-i4-002 나눌 수 없는 대유형 결과에서 기준과 글이 다른 문장과 반응 항목은 유형 페이지 문장으로 바뀐 것뿐이다", async () => {
    const { isTypeSentenceItemKey, isTypeSentenceSource } = await import("@/server/result-view/subtypes");
    const { computeAxes } = await loadAxes();
    const { typePageSentences } = await loadTypePageFixes();
    const { before, fixtures } = await context();
    const after = await afterRegression();
    const typeKeyOf = new Map(fixtures.map((fixture) => [fixture.id, computeAxes(fixture.input).typeKey]));
    const pageTexts = (fixtureId: string, locale: string): Set<string> =>
      new Set(SECTIONS.flatMap((section) => typePageSentences(typeKeyOf.get(fixtureId)!, section, locale as "ko" | "en")));

    const sentences = collectUndividedSentenceChanges(before, after, fixtures);
    const reactions = collectUndividedReactionChanges(before, after, fixtures);
    console.info(
      `TC-002 나눌 수 없는 대유형 견준 수: 개인 결과 ${sentences.cells}건, 문장 ${sentences.compared}개(글이 달라진 ${sentences.changed.length}개), 반응 항목 ${reactions.compared}개(글이 달라진 ${reactions.changed.length}개)`,
    );
    const specHasNull = await specHasUndivided();
    expectUndividedCount(sentences.compared, specHasNull, "견준 나눌 수 없는 대유형 결과 문장 수");
    expectUndividedCount(reactions.compared, specHasNull, "견준 나눌 수 없는 대유형 결과 반응 항목 수");
    expect([...sentences.lengthMismatch, ...reactions.lengthMismatch], "문장·반응 항목 개수가 기준과 다르거나 칸이 없는 곳").toEqual([]);

    const badSentences = sentences.changed.filter(
      (change) => !isTypeSentenceSource(change.source, change.section) || !pageTexts(change.fixtureId, change.locale).has(change.after),
    );
    expect(
      badSentences.map((change) => `${change.where}: ${JSON.stringify(change.before)} → ${JSON.stringify(change.after)}`),
      "유형 페이지 문장이 아닌 글로 바뀐 문장(경로: 기준 글 → 지금 글)",
    ).toEqual([]);
    const badReactions = reactions.changed.filter(
      (change) =>
        !(isTypeSentenceItemKey(change.itemKey, "personality") || isTypeSentenceItemKey(change.itemKey, "wealth")) ||
        !pageTexts(change.fixtureId, change.locale).has(change.after),
    );
    expect(
      badReactions.map((change) => `${change.where}(${change.itemKey}): ${JSON.stringify(change.before)} → ${JSON.stringify(change.after)}`),
      "유형 페이지 문장이 아닌 글로 바뀐 반응 항목(경로: 기준 글 → 지금 글)",
    ).toEqual([]);
  });

  it("TC-epic-20261116-i4-002 공유 그림 응답 해시는 환경이 기준과 같을 때 결과·궁합 견본마다 기준과 같다", async () => {
    const { readShareImageBaseline, currentShareImageEnv, shareImageEnvMatches } = await import("@/test-support/share-image-baseline");
    const baseline = readShareImageBaseline();
    const env = currentShareImageEnv();
    if (!shareImageEnvMatches(baseline, env)) {
      console.info(
        `TC-002 공유 그림 해시: 환경이 기준과 다름(실행기 image=${env.image}, platform=${env.platform}, arch=${env.arch}, node=${env.nodeVersion} / 기준 image=${baseline.image.name}@${baseline.image.digest}, platform=${baseline.platform}, arch=${baseline.arch}, node=${baseline.nodeVersion}). 견줌을 넘어간다(엄격한 견줌은 TC-003)`,
      );
      return;
    }
    const { hashes, errors } = await currentShareImageHashes();
    const mismatched = Object.keys(baseline.hashes).filter((key) => hashes[key] !== baseline.hashes[key]);
    console.info(`TC-002 공유 그림 해시 견줌: 기준 칸 ${Object.keys(baseline.hashes).length}개, 다른 칸 ${mismatched.length}개`);
    expect(Object.keys(baseline.hashes).length, "견준 공유 그림 칸 수가 0 이 아니다").toBeGreaterThan(0);
    expect(errors, "공유 그림을 못 그린 견본").toEqual([]);
    expect(mismatched, "공유 그림 sha256 이 기준과 다른 견본 id").toEqual([]);
  });

  it("TC-epic-20261116-i4-002 기준 시각 셋으로 두 번씩 계산해도 유형 키·세부형 코드가 바뀌지 않고 같은 입력은 같은 결과를 낸다", async () => {
    const { countSubtypeChanges, subtypeSnapshot } = await import("@/test-support/subtype-sample");
    const { BOUNDARY_REFERENCE_TIMES, withoutGender, countTypeChanges, typeKeyCoverage, typeCoveragePasses } = await import("@/test-support/timing-sample");
    const { TYPE_KEYS, computeAxes } = await loadAxes();
    const { sample } = await context();
    const sampleNoGender = sample.map((person) => ({ id: person.id, input: withoutGender(person.input) }));

    const subtypeChanges = await countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const subtypeChangesNoGender = await countSubtypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const typeChanges = await countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES);
    const typeChangesNoGender = await countTypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES);
    const coverage = typeKeyCoverage(sample);
    const twice = await Promise.all(
      sample.slice(0, 20).map(async ({ id, input }) => {
        const perTime = [];
        for (const at of BOUNDARY_REFERENCE_TIMES) {
          perTime.push({
            at: at.toISOString(),
            axes: [computeAxes(input), computeAxes(input)],
            snapshots: [await subtypeSnapshot(input, "ko", at), await subtypeSnapshot(input, "ko", at)],
          });
        }
        return { id, perTime };
      }),
    );
    console.info(`TC-002 기준 시각 견줌: 표본 ${sample.length}명(성별 있음·없음)×기준 시각 ${BOUNDARY_REFERENCE_TIMES.length}개, 두 번 계산 비교 ${twice.length}명×${BOUNDARY_REFERENCE_TIMES.length}시각, 기준 시각 R0 ${R0().toISOString()}`);

    expect(sample.length, "표본 크기가 0 이 아니다").toBeGreaterThan(0);
    expect(subtypeChanges.changed, "세부형 코드나 유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(subtypeChangesNoGender.changed, "세부형 코드나 유형 키가 바뀐 id(성별 없음)").toEqual([]);
    expect(typeChanges.changed, "유형 키가 바뀐 id(성별 있음)").toEqual([]);
    expect(typeChangesNoGender.changed, "유형 키가 바뀐 id(성별 없음)").toEqual([]);
    expect([...coverage.withGender].sort(), "coverage.withGender 가 TYPE_KEYS 와 같은 집합이다").toEqual([...TYPE_KEYS].sort());
    expect([...coverage.combined].sort(), "coverage.combined 가 TYPE_KEYS 와 같은 집합이다").toEqual([...TYPE_KEYS].sort());
    expect(typeCoveragePasses(coverage), "typeCoveragePasses(coverage)").toBe(true);
    for (const { id, perTime } of twice) {
      for (const { at, axes, snapshots } of perTime) {
        expect(axes[1], `${id} 의 ${at} 두 computeAxes 결과`).toEqual(axes[0]);
        expect(snapshots[1], `${id} 의 ${at} 두 subtypeSnapshot 결과`).toEqual(snapshots[0]);
      }
    }
  });

  it("TC-epic-20261116-i4-002 지금 판의 소축 ID 19개와 유형 키 32개가 기준과 순서까지 같다", async () => {
    const { SUB_AXIS_IDS, TYPE_KEYS } = await loadAxes();
    const { before } = await context();
    expect([...SUB_AXIS_IDS], "지금 판의 SUB_AXIS_IDS 가 기준과 순서까지 같다").toEqual([...before.subAxisIds]);
    expect([...TYPE_KEYS], "지금 판의 TYPE_KEYS 가 기준과 순서까지 같다").toEqual([...before.typeKeys]);
    expect(SUB_AXIS_IDS.length, "SUB_AXIS_IDS 길이").toBe(19);
    expect(TYPE_KEYS.length, "TYPE_KEYS 길이").toBe(32);
  });
});
