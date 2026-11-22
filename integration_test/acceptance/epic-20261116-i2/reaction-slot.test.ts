// @vitest-environment node
/**
 * TC-epic-20261116-i2-001(integration): 604명 표본에서 나눌 수 있는 대유형 결과마다 반응 항목이 3~4개이고 세부형 문장 항목이 1개 이상이며
 * axis-only 는 마지막 자리만 성격 설명(`others`)의 세부형 문장이고 나머지는 바꾸기 전과 같다.
 *
 * 머리 단언은 시험 몸체 첫머리에서 부른다: 표본 길이·id, 세부형 항목 키 꼴, 기준의 F 칸, F 머리 단언, 거짓 통과 방지.
 * 갈래와 후보 `c`(`others` 의 세부형 문장 가운데 `source.slot` 이 가장 작은 것)는 시험이 직접 훑어 낸다.
 * 후보 규칙은 ADR-0045 2.1 이다. 시험은 규칙을 `selectReactionItemsFor` 로 다시 만들지 않는다.
 * 본문은 표본 604명과 F 결과를 모두 본 뒤 묶음마다 어긋난 곳을 모아 단언 하나로 견준다(실패 사유가 한 번에 남는다).
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { kindOfReading, lowestSlotSubtypeSentence, sameItems, sameKeys, withoutSubtypeOthers } from "./support/candidates";
import { expectFixtureHead, type FixtureKind } from "./support/fixture-results";
import { LOCALES, R0, loadAxes, sampleTypeCounts } from "./support/heads";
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
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Group = "count" | "subtypeItem" | "axisOnlyLast" | "axisOnlyKey" | "traitUnchanged" | "undivided" | "kindCounts" | "afterAxisOnly" | "afterUndivided" | "afterTrait" | "localeKeys";

const GROUP_TITLE: Record<Group, string> = {
  count: "나눌 수 있는 대유형인데 반응 항목 수가 3~4개가 아니거나 base 와 수가 다르거나 세부형 항목이 없는 표본",
  subtypeItem: "표본의 axis-only 결과에 후보 c 가 없거나 base 가 빈 표본",
  axisOnlyLast: "axis-only 결과의 sel 이 [...base.slice(0, -1), 항목(c)] 과 키·글·순서까지 같지 않은 표본",
  axisOnlyKey: "axis-only 새 항목의 키·판정 자리·variant·개수가 규칙과 다른 표본",
  traitUnchanged: "subtype-trait 결과의 sel 이 selectReactionItems 와 다르다",
  undivided: "undivided 결과의 sel 이 base 와 키·개수·순서가 다르거나 세부형 항목이 있다",
  kindCounts: "subtypeKindCounts 의 갈래별 수가 시험이 직접 센 수와 다른 곳",
  afterAxisOnly: "F 의 axis-only 결과(ko·en)의 after 반응 항목이 before 와 키·글·순서가 다르거나 마지막 특징 자리가 세부형 문장 항목이 아닌 곳",
  afterUndivided: "F 의 undivided 결과의 after 반응 항목이 before 와 키·개수·순서가 다른 곳",
  afterTrait: "F 의 subtype-trait 결과의 after 반응 항목이 before 와 키·글·순서가 다른 곳",
  localeKeys: "F 의 axis-only 결과에서 ko·en 새 항목 키가 다른 곳",
};
const GROUP_ORDER = Object.keys(GROUP_TITLE) as Group[];

describe("반응 항목 한 자리", () => {
  it("TC-epic-20261116-i2-001 604명 표본에서 나눌 수 있는 대유형 결과마다 반응 항목이 3~4개이고 세부형 문장 항목이 1개 이상이며 axis-only 는 마지막 자리만 성격 설명의 세부형 문장이고 나머지는 바꾸기 전과 같다", async () => {
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const { subtypeKindFixtures, subtypeKindCounts } = await import("@/test-support/subtype-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { ITEM_KEY_PATTERN, itemKeyOf, pickReactionItems, selectReactionItems, selectReactionItemsFor } = await import("@/server/result-view/reaction-items");
    const { SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM, variantOfSource } = await import("@/server/result-view/subtypes");
    const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
    const { computeAxes } = await loadAxes();

    // 머리: 표본 길이·id
    const sample = syntheticSample604();
    expect(sample, "머리: 표본 길이").toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size, "머리: 표본 id 가 서로 다르다").toBe(604);

    // 머리: 세부형 항목 키가 ITEM_KEY_PATTERN 에 맞는다.
    expect(SUBTYPE_SENTENCE_CODES.length, "머리: SUBTYPE_SENTENCE_CODES 가 비어 있지 않다").toBeGreaterThan(0);
    const sampleKey = itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: SUBTYPE_SENTENCE_CODES[0]!, slot: 0 });
    expect(ITEM_KEY_PATTERN.test(sampleKey), `머리: 세부형 항목 키 ${sampleKey} 가 ITEM_KEY_PATTERN 에 맞는다`).toBe(true);

    // 머리: 기준의 개인 칸이 F 의 id 전부를 ko·en 로 담는다.
    const before = await readSubtypeRegressionBase();
    const fixtures = await subtypeKindFixtures();
    const missing = fixtures.flatMap((fixture) => LOCALES.filter((locale) => before.personal[fixture.id]?.[locale] === undefined).map((locale) => `${fixture.id} ${locale}`));
    expect(missing, "머리: before.personal 에 없는 F 칸").toEqual([]);

    // 머리: F 머리 단언
    await expectFixtureHead(fixtures);

    // 머리: 거짓 통과 방지. axis-only 결과 하나의 others 에서 세부형 문장을 모두 뺀 사본을 넣으면 pickReactionItems 와 같다.
    const { count } = await sampleTypeCounts(sample);
    let guardChecked = false;
    for (const { input } of sample) {
      if ((count[computeAxes(input).typeKey] ?? 0) < 2) continue;
      const reading = await buildResultReading(input, "ko", R0());
      if (kindOfReading(true, reading.personality) !== "axis-only") continue;
      expect(
        sameItems(selectReactionItemsFor(withoutSubtypeOthers(reading.personality)), pickReactionItems(reading.personality.features)),
        "머리: others 에서 세부형 문장을 뺀 사본의 selectReactionItemsFor 가 pickReactionItems 와 같다",
      ).toBe(true);
      guardChecked = true;
      break;
    }
    expect(guardChecked, "머리: 거짓 통과 방지를 돌릴 axis-only 표본 결과가 있다").toBe(true);

    const problems = Object.fromEntries(GROUP_ORDER.map((group) => [group, [] as string[]])) as Record<Group, string[]>;

    // 표본 604명
    const own: Record<FixtureKind, number> = { "subtype-trait": 0, "axis-only": 0, undivided: 0 };
    for (const { id, input } of sample) {
      const divided = (count[computeAxes(input).typeKey] ?? 0) >= 2;
      const reading = await buildResultReading(input, "ko", R0());
      const { features, others } = reading.personality;
      const base = pickReactionItems(features);
      const sel = selectReactionItemsFor(reading.personality);
      const kind = kindOfReading(divided, reading.personality);
      own[kind] += 1;
      const subItems = sel.filter((item) => item.source.system === SUBTYPE_SYSTEM);

      if (kind === "undivided") {
        if (!sameKeys(sel, base) || subItems.length > 0) problems.undivided.push(`${id}: sel [${sel.map((item) => item.itemKey)}] base [${base.map((item) => item.itemKey)}] 세부형 항목 ${subItems.length}개`);
        continue;
      }
      if (sel.length < 3 || sel.length > 4 || sel.length !== base.length || subItems.length < 1) {
        problems.count.push(`${id}(${kind}): sel ${sel.length}개 base ${base.length}개 세부형 항목 ${subItems.length}개`);
      }
      if (kind === "subtype-trait") {
        if (!sameItems(sel, selectReactionItems(features))) problems.traitUnchanged.push(`${id}: sel 이 selectReactionItems 와 다르다`);
        continue;
      }
      // axis-only
      const c = lowestSlotSubtypeSentence(others);
      if (c === undefined || base.length === 0) {
        problems.subtypeItem.push(`${id}: 후보 c ${c === undefined ? "없음" : "있음"}·base ${base.length}개`);
        continue;
      }
      const expected = [...base.slice(0, -1).map(({ itemKey, text }) => ({ itemKey, text })), { itemKey: itemKeyOf(c.source), text: c.text }];
      if (!sameItems(sel, expected)) problems.axisOnlyLast.push(`${id}: sel [${sel.map((item) => item.itemKey)}] 기대 [${expected.map((item) => item.itemKey)}]`);
      const newItem = sel[sel.length - 1];
      const baseLast = base[base.length - 1]!;
      const keyOk =
        newItem !== undefined &&
        ITEM_KEY_PATTERN.test(newItem.itemKey) &&
        newItem.itemKey === itemKeyOf(c.source) &&
        newItem.itemKey.startsWith(`${SUBTYPE_SYSTEM}:${reading.subtype.code}:`) &&
        !base.some((item) => item.itemKey === newItem.itemKey) &&
        !sel.some((item) => item.itemKey === baseLast.itemKey) &&
        subItems.length === 1 &&
        variantOfSource(c.source) === reading.subtype.code;
      if (!keyOk) problems.axisOnlyKey.push(`${id}: 새 항목 ${newItem?.itemKey} 세부형 코드 ${reading.subtype.code} 세부형 항목 ${subItems.length}개`);
    }
    if (own["axis-only"] < 1) problems.subtypeItem.push(`표본에 axis-only 결과가 ${own["axis-only"]}명이다`);
    const reported = await subtypeKindCounts(sample);
    if (reported["subtype-trait"] !== own["subtype-trait"] || reported["axis-only"] !== own["axis-only"] || reported.undivided !== own.undivided) {
      problems.kindCounts.push(`subtypeKindCounts ${JSON.stringify(reported)} 시험이 직접 센 수 ${JSON.stringify(own)}`);
    }

    // F: 기준과 지금 판의 반응 항목을 견준다.
    const after = await afterRegression();
    const compared: Record<FixtureKind, Set<string>> = { "subtype-trait": new Set(), "axis-only": new Set(), undivided: new Set() };
    for (const fixture of fixtures) {
      const newKeys: Record<string, string> = {};
      for (const locale of LOCALES) {
        const left = before.personal[fixture.id]?.[locale]?.reactionItems ?? [];
        const right = after.personal[fixture.id]?.[locale]?.reactionItems ?? [];
        const where = `${fixture.id}(${fixture.kind}) ${locale}`;
        compared[fixture.kind].add(fixture.id);
        if (fixture.kind === "axis-only") {
          // 기준 파일을 앞 증분이 끝난 판(i3 의 B)에서 다시 뽑았다. before 는 이미 앞 증분 규칙이 적용된 값이라 이 증분은 반응 항목을 바꾸지 않으므로
          // before 와 after 가 키·글·순서까지 같다. 마지막 특징 자리(끝에서 둘째)는 양쪽 모두 세부형 문장 항목이다(ADR-0049 2.6, 갈래 i3-002).
          const at = left.length - 2;
          const unchanged = sameItems(left, right);
          const lastIsSubtype = left[at]?.itemKey.startsWith(`${SUBTYPE_SYSTEM}:`) === true && right[at]?.itemKey.startsWith(`${SUBTYPE_SYSTEM}:`) === true;
          if (!unchanged || !lastIsSubtype) problems.afterAxisOnly.push(`${where}: before [${left.map((item) => item.itemKey)}] after [${right.map((item) => item.itemKey)}]`);
          newKeys[locale] = right[at]?.itemKey ?? "";
        } else if (fixture.kind === "undivided") {
          if (!sameKeys(left, right)) problems.afterUndivided.push(`${where}: before [${left.map((item) => item.itemKey)}] after [${right.map((item) => item.itemKey)}]`);
        } else if (!sameItems(left, right)) {
          problems.afterTrait.push(`${where}: before [${left.map((item) => item.itemKey)}] after [${right.map((item) => item.itemKey)}]`);
        }
      }
      if (fixture.kind === "axis-only" && newKeys.ko !== newKeys.en) problems.localeKeys.push(`${fixture.id}: ko ${newKeys.ko} en ${newKeys.en}`);
    }

    const counts = `표본 갈래 ${JSON.stringify(own)}. 견준 픽스처 수 subtype-trait ${compared["subtype-trait"].size} / axis-only ${compared["axis-only"].size} / undivided ${compared.undivided.size}`;
    console.log(`TC-epic-20261116-i2-001 ${counts}`);
    expect(compared["axis-only"].size, "axis-only 갈래 견준 픽스처 수").toBeGreaterThanOrEqual(2);
    expect(compared["subtype-trait"].size, "subtype-trait 갈래 견준 픽스처 수").toBeGreaterThanOrEqual(1);
    if (own.undivided > 0) expect(compared.undivided.size, "undivided 갈래 견준 픽스처 수").toBeGreaterThan(0);

    const failed = GROUP_ORDER.filter((group) => problems[group].length > 0);
    const perGroup = GROUP_ORDER.map((group) => `${group} ${problems[group].length}`).join(" / ");
    const firstFailed = failed[0];
    const detail = firstFailed === undefined ? "" : `첫 어긋난 묶음 ${firstFailed}(${GROUP_TITLE[firstFailed]}) 앞 다섯: ${problems[firstFailed].slice(0, 5).join(" | ")}`;
    expect(failed.length, `${counts}. 묶음별 어긋난 곳 수: ${perGroup}. ${detail}`).toBe(0);
  });
});
