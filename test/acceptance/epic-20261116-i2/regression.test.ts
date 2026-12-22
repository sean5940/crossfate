// @vitest-environment node
/**
 * TC-epic-20261116-i2-006(golden, `baseline: green`): 나눌 수 있는 대유형 결과의 문장·유형 이름·유형 페이지 두 절 밖·궁합·공유 그림이
 * 바꾸기 전과 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다.
 *
 * 이 파일에는 F 머리 단언과 세부형 항목·`variant`·`reaction_view` 를 요구하는 머리 단언을 두지 않는다(`baseline: green`).
 * 머리 단언은 (가)~(마)다. (라)는 두 diff 함수가 거짓 통과하지 않는지를 기준 사본 여덟에서 한 칸씩 바꿔 본다.
 * 공유 그림 sha256 은 기준을 뽑은 Node 판(.nvmrc)에서만 같은 값이 나온다. 판 일치는 TC-007 이 본다.
 * `after` 는 `afterRegression()` 이 파일에서 한 번 만든다(렌더러는 앞 에픽 support/regression-after.ts).
 * 유형 페이지의 주소·제목·설명 메타는 기준 파일에 칸이 없어 기준과 견주지 못한다. 본문(두 절 밖)만 견준다(구현 문서에 적었다).
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, R0, loadAxes } from "../../../integration_test/acceptance/epic-20261116-i2/support/heads";
import { afterRegression, enableBaseRenderEnv, regressionRenderer } from "../../../integration_test/acceptance/epic-20261116-i2/support/regression-after";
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

vi.setConfig({ testTimeout: 900_000, hookTimeout: 300_000 });

beforeAll(() => {
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Support = typeof import("@/test-support/subtype-regression");
type Base = Awaited<ReturnType<Support["readSubtypeRegressionBase"]>>;

/** 기준 사본에서 한 칸만 바꾼 값과 기준을 견줘 차이가 잡히는지 본다. 잡힌 사본 이름을 모은다. */
function expectDiffCaught(diff: (before: Base, after: Base) => readonly string[], before: Base, label: string, change: (copy: Base) => void, caught: string[]): void {
  const copy = structuredClone(before);
  change(copy);
  expect(diff(before, copy), `머리 (라): ${label} 한 칸을 바꾼 사본과 기준의 diff`).not.toEqual([]);
  caught.push(label);
}

describe("바꾸기 전 커밋과의 같음", () => {
  it("TC-epic-20261116-i2-006 나눌 수 있는 대유형 결과의 문장·유형 이름·유형 페이지 두 절 밖·궁합·공유 그림이 바꾸기 전과 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다", async () => {
    const { readSubtypeRegressionBase, diffOutsideSubtype, diffDividedSections, typePageBodyOutsideSections } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures, subtypeFixtureInputs, SUBTYPE_REGRESSION_PAIRS, countSubtypeChanges } = await import("@/test-support/subtype-sample");
    const { syntheticSample604, BOUNDARY_REFERENCE_TIMES, withoutGender, countTypeChanges, typeKeyCoverage, typeCoveragePasses } = await import("@/test-support/timing-sample");
    const { subtypeSnapshot } = await import("@/test-support/subtype-sample");
    const { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } = await loadAxes();
    const before = await readSubtypeRegressionBase();
    const fixtures = await subtypeKindFixtures();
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
        else if (!/^[0-9a-f]{64}$/.test(baseHashes[`personal.${fixture.id}.${locale}`] ?? "")) badPersonal.push(`${fixture.id} ${locale}: 공유 그림 기준 해시 꼴`);
      }
    }
    expect(badPersonal, "머리 (가): 기준의 개인 결과 칸 가운데 꼴이 어긋난 곳").toEqual([]);
    expect(fixtures.length, "머리 (가): 픽스처 수").toBeGreaterThan(0);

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

    // 머리 (다): 유형 페이지 기준이 32 키 전부를 ko 로 담고 소축 ID·유형 키 목록이 중복 없이 19개·32개이며 기준 커밋이 있다.
    expect(TYPE_KEYS.filter((typeKey) => before.typePages[typeKey]?.ko === undefined), "머리 (다): 기준에 ko 유형 페이지가 없는 유형 키").toEqual([]);
    expect(new Set(before.subAxisIds).size, "머리 (다): before.subAxisIds 중복 없는 개수").toBe(19);
    expect(before.subAxisIds.length, "머리 (다): before.subAxisIds 길이").toBe(19);
    expect(new Set(before.typeKeys).size, "머리 (다): before.typeKeys 중복 없는 개수").toBe(32);
    expect(before.typeKeys.length, "머리 (다): before.typeKeys 길이").toBe(32);
    expect(before.baseCommit, "머리 (다): before.baseCommit").not.toBe("");

    // 머리 (라): 기준 사본에서 한 칸씩 바꾼 여덟 사본이 모두 차이로 잡힌다.
    const caught: string[] = [];
    const personalCells = fixtures.flatMap((fixture) => LOCALES.map((locale) => ({ id: fixture.id, locale })));
    const firstWithOther = personalCells.find(({ id, locale }) => Object.values(before.personal[id]?.[locale]?.otherSections ?? {}).some((list) => list.length > 0));
    const dividedFixture = fixtures.find((fixture) => fixture.kind !== "undivided");
    const firstPair = SUBTYPE_REGRESSION_PAIRS[0];
    expect(firstWithOther, "머리 (라): otherSections 에 문장이 있는 개인 결과 칸").toBeDefined();
    expect(dividedFixture, "머리 (라): 나눌 수 있는 대유형 픽스처").toBeDefined();
    expect(firstPair, "머리 (라): 첫 궁합 짝").toBeDefined();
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
    expect(diffShareHashes(baseHashes, { ...baseHashes, [`personal.${firstCell.id}.${firstCell.locale}`]: "0".repeat(64) }), "머리 (라): 개인 공유 그림 해시 한 칸을 바꾼 사본과 기준 해시의 diffShareHashes").not.toEqual([]);
    caught.push("공유 그림 해시");
    expectDiffCaught(diffOutsideSubtype, before, "궁합 bodyText", (copy) => {
      (copy.compat[firstPair.id]!.ko as { bodyText: string }).bodyText += "(변조)";
    }, caught);
    const divided = (fixtureId: string) => ({ id: fixtureId, locale: "ko" });
    const dividedDiff = (a: Base, b: Base) => diffDividedSections(a, b, fixtures);
    expectDiffCaught(dividedDiff, before, "나눌 수 있는 대유형 subtypeSections 문장 글", (copy) => {
      (cellOf(copy, divided(dividedFixture.id)).subtypeSections.personality[0] as { text: string }).text += "(변조)";
    }, caught);
    expectDiffCaught(dividedDiff, before, "나눌 수 있는 대유형 subtypeSections 문장 출처", (copy) => {
      (cellOf(copy, divided(dividedFixture.id)).subtypeSections.personality[0]!.source as { slot: number }).slot += 1;
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "subAxisIds 하나 빼기", (copy) => {
      copy.subAxisIds = copy.subAxisIds.slice(1);
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeKeys 두 자리 맞바꾸기", (copy) => {
      const keys = [...copy.typeKeys];
      [keys[0], keys[1]] = [keys[1]!, keys[0]!];
      copy.typeKeys = keys;
    }, caught);
    expect(caught.length, `머리 (라): 차이가 잡힌 사본 수(${caught.join(", ")})`).toBe(8);

    // 머리 (마): 유형 페이지 본문 대조는 두 절 문장을 뺀 나머지다. 같은 쪽 기준에서 칸을 만들 수 있다.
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
    const sample = syntheticSample604();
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

    // 관측 결과
    expect(diffOutsideSubtype(before, after), "바꾸기 전 커밋과 달라진 자리의 경로(두 절 밖)").toEqual([]);
    expect(diffShareHashes(baseHashes, await currentShareHashesFor(Object.keys(baseHashes), await regressionRenderer())), "공유 그림 sha256 이 기준 해시와 다른 칸").toEqual([]);
    expect(diffDividedSections(before, after, fixtures), "나눌 수 있는 대유형 성격·재물 절 문장(글·출처)이 달라진 경로").toEqual([]);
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
