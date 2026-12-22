// @vitest-environment node
/**
 * TC-epic-20261116-004(golden, `baseline: green`): 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절과
 * 소축 ID·유형 키 목록이 바꾸기 전 커밋과 같다.
 *
 * 이 파일에는 F 머리 단언과 세부형 문장·묶음·variant 를 요구하는 머리 단언을 두지 않는다(`baseline: green`).
 * 머리 단언은 (가)~(마)다. (라)는 `diffOutsideSubtype` 가 거짓 통과하지 않는지를 기준 사본 여덟에서 한 칸씩 바꿔 본다.
 * 공유 그림 sha256 은 기준을 뽑은 환경(macOS Darwin 27.2.0, Node v22.19.0)에서만 같은 값이 나온다.
 * `after` 는 `afterRegression()` 이 파일에서 한 번 만든다(렌더러는 support/regression-after.ts).
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { afterRegression, enableBaseRenderEnv, regressionRenderer } from "../../../integration_test/acceptance/epic-20261116/support/regression-after";
import { LOCALES, loadAxes } from "../../../integration_test/acceptance/epic-20261116/support/heads";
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

/** 기준 사본에서 한 칸만 바꾼 값과 기준을 견줘 차이가 잡히는지 본다. 잡힌 사본 이름을 모은다. */
function expectDiffCaught(diff: Support["diffOutsideSubtype"], before: Base, label: string, change: (copy: Base) => void, caught: string[]): void {
  const copy = structuredClone(before);
  change(copy);
  expect(diff(before, copy), `머리 (라): ${label} 한 칸을 바꾼 사본과 기준의 diffOutsideSubtype`).not.toEqual([]);
  caught.push(label);
}

describe("바꾸기 전 커밋과의 같음", () => {
  it("TC-epic-20261116-004 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절과 소축 ID·유형 키 목록이 바꾸기 전 커밋과 같다", async () => {
    const { readSubtypeRegressionBase, diffOutsideSubtype } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures, subtypeFixtureInputs, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const { SUB_AXIS_IDS, TYPE_KEYS, computeAxes, isDividedType } = await loadAxes();
    const before = await readSubtypeRegressionBase();
    // 공유 그림 해시는 기준 파일 칸(`shareImageSha256`)이 아니라 `share-image-baseline.json` 의 `hashes` 에서 읽는다(ADR-0053 2.3).
    const baseHashes = await baselineShareHashes();

    // 머리 (마): 바꾸기 전 커밋이 적혀 있다.
    expect(before.baseCommit, "머리 (마): before.baseCommit").not.toBe("");

    // 머리 (가): 개인 결과 기준이 픽스처 전부를 ko·en 으로 담는다.
    const fixtures = await subtypeKindFixtures();
    const badPersonal: string[] = [];
    for (const fixture of fixtures) {
      for (const locale of LOCALES) {
        const cell = before.personal[fixture.id]?.[locale];
        if (cell === undefined) badPersonal.push(`${fixture.id} ${locale}: 칸 없음`);
        else if (cell.typeName === "") badPersonal.push(`${fixture.id} ${locale}: typeName 이 비었다`);
        else if (Object.keys(cell.otherSections).length === 0) badPersonal.push(`${fixture.id} ${locale}: otherSections 가 비었다`);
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
      const typeKey = computeAxes(fixture.input).typeKey;
      return { typeKey, subtypeCode: fixture.subtypeCode, divided: isDividedType(typeKey) };
    };
    const pairs = SUBTYPE_REGRESSION_PAIRS.map((pair) => ({ pair, a: profileOf(pair.a), b: profileOf(pair.b) }));
    expect(pairs.filter(({ a, b }) => a === undefined || b === undefined).map(({ pair }) => pair.id), "머리 (나): 픽스처 입력에 없는 짝의 id").toEqual([]);
    expect(pairs.filter(({ a, b }) => a?.typeKey !== b?.typeKey).length, "머리 (나): 두 입력의 대유형이 다른 짝 수").toBeGreaterThanOrEqual(1);
    expect(pairs.filter(({ a, b }) => a?.typeKey === b?.typeKey && a?.subtypeCode !== b?.subtypeCode).length, "머리 (나): 대유형이 같고 세부형이 다른 짝 수").toBeGreaterThanOrEqual(1);
    const hasUndivided = subtypeFixtureInputs().some((fixture) => !isDividedType(computeAxes(fixture.input).typeKey));
    if (hasUndivided) {
      expect(pairs.filter(({ a, b }) => a?.divided === false || b?.divided === false).length, "머리 (나): 나눌 수 없는 대유형의 픽스처가 든 짝 수").toBeGreaterThanOrEqual(1);
    }

    // 머리 (다): 유형 페이지 기준이 32 키 전부를 ko 로 담고 소축 ID·유형 키 목록이 중복 없이 19개·32개다.
    expect(TYPE_KEYS.filter((typeKey) => before.typePages[typeKey]?.ko === undefined), "머리 (다): 기준에 ko 유형 페이지가 없는 유형 키").toEqual([]);
    expect(TYPE_KEYS.length, "머리 (다): TYPE_KEYS 길이").toBe(32);
    expect(new Set(before.subAxisIds).size, "머리 (다): before.subAxisIds 중복 없는 개수").toBe(19);
    expect(before.subAxisIds.length, "머리 (다): before.subAxisIds 길이").toBe(19);
    expect(new Set(before.typeKeys).size, "머리 (다): before.typeKeys 중복 없는 개수").toBe(32);
    expect(before.typeKeys.length, "머리 (다): before.typeKeys 길이").toBe(32);

    // 머리 (라): 기준 사본에서 한 칸씩 바꾼 여덟 사본이 모두 차이로 잡힌다.
    const caught: string[] = [];
    const personalCells = fixtures.flatMap((fixture) => LOCALES.map((locale) => ({ id: fixture.id, locale })));
    const firstWithOtherSentence = personalCells.find(({ id, locale }) => Object.values(before.personal[id]?.[locale]?.otherSections ?? {}).some((list) => list.length > 0));
    expect(firstWithOtherSentence, "머리 (라): otherSections 에 문장이 있는 개인 결과 칸").toBeDefined();
    const firstWithNonType = personalCells.find(({ id, locale }) => (before.personal[id]?.[locale]?.nonTypeSentencesInSubtypeSections.length ?? 0) > 0);
    expect(firstWithNonType, "머리 (라): nonTypeSentencesInSubtypeSections 가 비지 않은 개인 결과 칸").toBeDefined();
    const firstCell = personalCells[0];
    const firstPair = SUBTYPE_REGRESSION_PAIRS[0];
    const firstTypePage = TYPE_KEYS.find((typeKey) => before.typePages[typeKey]?.ko !== undefined);
    expect(firstCell, "머리 (라): 첫 개인 결과 칸").toBeDefined();
    expect(firstPair, "머리 (라): 첫 궁합 짝").toBeDefined();
    expect(firstTypePage, "머리 (라): 첫 유형 페이지").toBeDefined();
    if (firstWithOtherSentence === undefined || firstWithNonType === undefined || firstCell === undefined || firstPair === undefined || firstTypePage === undefined) return;

    const cellOf = (copy: Base, at: { id: string; locale: string }) => copy.personal[at.id]![at.locale]!;
    expectDiffCaught(diffOutsideSubtype, before, "otherSections 글", (copy) => {
      const section = Object.values(cellOf(copy, firstWithOtherSentence).otherSections).find((list) => list.length > 0)!;
      (section[0] as { text: string }).text += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "typeName", (copy) => {
      (cellOf(copy, firstCell) as { typeName: string }).typeName += "(변조)";
    }, caught);
    const firstHashKey = `personal.${firstCell.id}.${firstCell.locale}`;
    expect(diffShareHashes(baseHashes, { ...baseHashes, [firstHashKey]: "0".repeat(64) }), "머리 (라): 개인 공유 그림 해시 한 칸을 바꾼 사본과 기준 해시의 diffShareHashes").not.toEqual([]);
    caught.push("개인 공유 그림 해시");
    expectDiffCaught(diffOutsideSubtype, before, "궁합 bodyText", (copy) => {
      (copy.compat[firstPair.id]!.ko as { bodyText: string }).bodyText += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "유형 페이지 본문", (copy) => {
      copy.typePages[firstTypePage]!.ko += "(변조)";
    }, caught);
    expectDiffCaught(diffOutsideSubtype, before, "nonTypeSentencesInSubtypeSections 글", (copy) => {
      (cellOf(copy, firstWithNonType).nonTypeSentencesInSubtypeSections[0] as { text: string }).text += "(변조)";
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

    // 동작: 바꾼 판에서 같은 값을 만들어 기준과 견준다.
    const after = await afterRegression();
    expect(diffOutsideSubtype(before, after), "바꾸기 전 커밋과 달라진 자리의 경로").toEqual([]);
    expect(diffShareHashes(baseHashes, await currentShareHashesFor(Object.keys(baseHashes), await regressionRenderer())), "공유 그림 sha256 이 기준 해시와 다른 칸").toEqual([]);
    expect([...SUB_AXIS_IDS], "지금 판의 SUB_AXIS_IDS 가 기준과 순서까지 같다").toEqual([...before.subAxisIds]);
    expect([...TYPE_KEYS], "지금 판의 TYPE_KEYS 가 기준과 순서까지 같다").toEqual([...before.typeKeys]);
  });
});
