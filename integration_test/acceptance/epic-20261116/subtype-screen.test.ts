// @vitest-environment node
/**
 * TC-epic-20261116-002(integration): 바꾸기 전에 만든 결과를 포함해 ko·en 결과 화면에서 나눌 수 있는 대유형은 두 갈래 모두
 * 성격 절·재물 구획의 대유형 판정 자리가 세부형 문장이고 공용에만 있는 문장이 0개다.
 * 나눌 수 없는 대유형은 두 구획 문장이 바꾸기 전 커밋과 같다. 단 epic-20261116-i4(ADR-0053 2.2)부터 공용 문장 자리는
 * 유형 페이지 새 문장을 따르므로 기준과 글이 다른 문장은 그 자리가 공용 문장이고 지금 글이 그 유형 페이지 문장일 때만 허용한다.
 *
 * 머리 단언은 시험 몸체 첫머리에서 부른다. Key 상수와 `subtypeUxKey`, F 머리 단언(`expectFixtureHead`),
 * 코드마다 로캘마다 공용에만 있는 성격·재물 문장 1개 이상, 기준 파일이 픽스처 전부를 ko·en 로 담고 성격 구획이 비지 않음이다.
 *
 * 본문은 결과 전부를 관측해 확인 묶음마다 어긋난 곳을 모은 뒤 단언 하나로 견준다. 묶음마다 어긋난 곳 수와 갈래별 견준 픽스처 수가
 * 그 단언의 메시지에 함께 남는다. 첫 어긋난 묶음은 묶음 순서로 정한다(`subtypeCode`·`kind` 묶음이 첫째).
 * 세부형 항목은 `variant` 가 아니라 항목 키 머리(`SUBTYPE_SYSTEM`)로 가른다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seedFixtureResults, type FixtureKind } from "./support/fixture-results";
import { LOCALES, SUBTYPE_KEYS, loadAxes, loadNarrate } from "./support/heads";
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
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261116-002-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Group = "observe" | "code" | "oldSentences" | "bundleOwn" | "bundleCount" | "creatorBundle" | "undividedTexts" | "diffUndivided";

const GROUP_TITLE: Record<Group, string> = {
  observe: "화면 관측이 던진 곳",
  code: "subtypeCode·kind 가 픽스처 값과 다르거나 나눌 수 없는 대유형에 묶음 글이 있는 곳",
  oldSentences: "공용에만 있는 옛 문장이 성격·재물 글이나 반응 항목에 남은 곳",
  bundleOwn: "묶음 안 글이 그 결과 세부형 문장 목록에 없는 곳",
  bundleCount: "묶음 글 수나 구획 문장 수가 기준 파일의 대유형 판정 자리 수와 다른 곳",
  creatorBundle: "만든 브라우저의 세부형 항목·묶음이 다른 브라우저의 성격 묶음과 이어지지 않는 곳",
  undividedTexts: "나눌 수 없는 대유형의 두 구획 글이 기준 파일의 글과 다르고 유형 페이지 문장 따름으로도 설명되지 않는 곳",
  diffUndivided: "diffUndivided 가 낸 달라진 자리",
};

// 유형 페이지 다섯 절(ADR-0053 6절 `TypePageSection`, 화면 순서).
const TYPE_PAGE_SECTIONS = ["personality", "love", "career", "wealth", "flow"] as const;
const missingFrom = (items: readonly string[], pool: readonly string[]): string[] => items.filter((item) => !pool.includes(item));

describe("결과 화면의 세부형 문장", () => {
  it("TC-epic-20261116-002 ko·en 결과 화면에서 나눌 수 있는 대유형은 두 갈래 모두 대유형 판정 자리가 세부형 문장이고 공용에만 있는 문장이 0개이며 나눌 수 없는 대유형은 바꾸기 전 커밋과 같다", async () => {
    // 머리: Key 상수와 subtypeUxKey 가 같은 문자열이다.
    const { subtypeUxKey } = await import("@/components/result-layout/ux-key");
    for (const [element, key] of Object.entries(SUBTYPE_KEYS)) {
      expect(subtypeUxKey(element as keyof typeof SUBTYPE_KEYS), `머리: subtypeUxKey('${element}')`).toBe(key);
    }

    // 머리: F 머리 단언
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const set = await seedFixtureResults(resetFixtureDb());
    await expectFixtureHead(set);

    const { TYPE_KEYS, computeAxes, isDividedType, subtypeOf } = await loadAxes();
    const { sharedTypeSentences, subtypeSentences, typePageSentences } = await loadNarrate();
    const { SUBTYPE_SENTENCE_CODES, SUBTYPE_SYSTEM, isTypeSentenceSource, subtypeCodeOf, typeCodeOf } = await import("@/server/result-view/subtypes");

    // 머리: 코드마다 로캘마다 공용에만 있는 성격 문장과 재물 문장이 하나 이상이다.
    const dividedEntries = TYPE_KEYS.filter((typeKey) => isDividedType(typeKey)).flatMap((typeKey) => [1, 2].map((n) => ({ typeKey, n: n as 1 | 2, code: subtypeCodeOf({ typeKey, n: n as 1 | 2 }) })));
    expect(dividedEntries.map((entry) => entry.code).sort(), "머리: 나눌 수 있는 대유형의 세부형 코드가 SUBTYPE_SENTENCE_CODES 와 같다").toEqual([...SUBTYPE_SENTENCE_CODES].sort());
    const withoutOld: string[] = [];
    for (const { typeKey, n, code } of dividedEntries) {
      for (const locale of LOCALES) {
        for (const section of ["personality", "wealth"] as const) {
          const own = subtypeSentences(typeKey, n, section, locale);
          if (sharedTypeSentences(typeKey, section, locale).filter((sentence) => !own.includes(sentence)).length === 0) withoutOld.push(`${code}/${locale}/${section}`);
        }
      }
    }
    expect(withoutOld, `머리: 공용에만 있는 문장이 없는 코드·로캘·절 ${withoutOld.length}개. 앞 다섯: ${withoutOld.slice(0, 5).join(" ")}`).toEqual([]);

    // 머리: 기준 파일이 픽스처 전부를 ko·en 로 담고 칸마다 성격 구획이 비어 있지 않다.
    const { readSubtypeRegressionBase, diffUndivided } = await import("@/test-support/subtype-regression");
    const before = await readSubtypeRegressionBase();
    const badBase = set.fixtures.flatMap((fixture) =>
      LOCALES.filter((locale) => (before.personal[fixture.id]?.[locale]?.subtypeSections.personality.length ?? 0) === 0).map((locale) => `${fixture.id} ${locale}`),
    );
    expect(badBase, "머리: 기준 파일에 없거나 subtypeSections.personality 가 빈 픽스처·로캘").toEqual([]);

    // 동작
    const after = await afterRegression();
    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");

    const problems: Record<Group, string[]> = { observe: [], code: [], oldSentences: [], bundleOwn: [], bundleCount: [], creatorBundle: [], undividedTexts: [], diffUndivided: [] };
    const compared: Record<FixtureKind, Set<string>> = { "subtype-trait": new Set(), "axis-only": new Set(), undivided: new Set() };
    const origins = { L: 0, N: 0 };

    for (const result of set.results) {
      const { typeKey, n } = subtypeOf(computeAxes(result.input));
      const divided = isDividedType(typeKey);
      compared[result.kind].add(result.inputId);
      origins[result.origin] += 1;
      for (const locale of LOCALES) {
        const where = (context: "S" | "C") => `${result.resultId}(${result.origin} ${result.kind}) ${locale} ${context}`;
        const baseSections = before.personal[result.inputId]?.[locale]?.subtypeSections;
        if (baseSections === undefined) continue;
        const observe = async (creator: boolean) => {
          try {
            return await observeSubtypeScreen({ resultId: result.resultId, locale, creator });
          } catch (error) {
            problems.observe.push(`${where(creator ? "C" : "S")}: ${error instanceof Error ? error.message : String(error)}`);
            return undefined;
          }
        };
        const other = await observe(false);
        const creator = await observe(true);
        if (other === undefined || creator === undefined) continue;
        const views = [
          { context: "S" as const, observed: other },
          { context: "C" as const, observed: creator },
        ];

        for (const { context, observed } of views) {
          const expectedCode = divided ? result.subtypeCode : `${typeCodeOf(typeKey)}-1`;
          if (observed.subtypeCode !== expectedCode || observed.subtypeCode !== result.subtypeCode || observed.kind !== result.kind) {
            problems.code.push(`${where(context)}: subtypeCode '${observed.subtypeCode}'(기대 '${expectedCode}') kind ${observed.kind}(기대 ${result.kind})`);
          }
        }

        if (divided) {
          const ownP = subtypeSentences(typeKey, n, "personality", locale);
          const ownW = subtypeSentences(typeKey, n, "wealth", locale);
          const oldP = sharedTypeSentences(typeKey, "personality", locale).filter((sentence) => !ownP.includes(sentence));
          const oldW = sharedTypeSentences(typeKey, "wealth", locale).filter((sentence) => !ownW.includes(sentence));
          // 기준 파일이 이미 세부형 문장을 담은 커밋에서 뽑혀(epic-20261116-i2) 판정 자리 문장은 출처가 세부형이다. 두 출처를 모두 센다.
          const slotsP = baseSections.personality.filter(({ source }) => isTypeSentenceSource(source, "personality") || source.system === SUBTYPE_SYSTEM).length;
          const slotsW = baseSections.wealth.filter(({ source }) => isTypeSentenceSource(source, "wealth") || source.system === SUBTYPE_SYSTEM).length;

          for (const { context, observed } of views) {
            const reactionTexts = observed.reactionItems.map((item) => item.text);
            const leftP = oldP.filter((sentence) => observed.personalityTexts.includes(sentence) || reactionTexts.includes(sentence));
            const leftW = oldW.filter((sentence) => observed.wealthTexts.includes(sentence));
            if (leftP.length + leftW.length > 0) problems.oldSentences.push(`${where(context)}: 남은 옛 성격 문장 ${leftP.length}개·재물 문장 ${leftW.length}개 ${JSON.stringify([...leftP, ...leftW].slice(0, 2))}`);

            const strayP = missingFrom(observed.subtypePersonality, ownP);
            const strayW = missingFrom(observed.subtypeWealth, ownW);
            if (strayP.length + strayW.length > 0) problems.bundleOwn.push(`${where(context)}: 세부형 목록에 없는 묶음 글 ${JSON.stringify([...strayP, ...strayW].slice(0, 2))}`);

            const wealthOk = observed.subtypeWealth.length >= 1 && observed.subtypeWealth.length === slotsW;
            if (!wealthOk) problems.bundleCount.push(`${where(context)}: 재물 묶음 글 ${observed.subtypeWealth.length}개(기준 판정 자리 ${slotsW}개. 1개 이상이어야 한다)`);
          }
          if (other.subtypePersonality.length < 1 || other.subtypePersonality.length !== slotsP) {
            problems.bundleCount.push(`${where("S")}: 성격 묶음 글 ${other.subtypePersonality.length}개(기준 판정 자리 ${slotsP}개. 1개 이상이어야 한다)`);
          }
          if (other.personalityTexts.length !== baseSections.personality.length || other.wealthTexts.length !== baseSections.wealth.length) {
            problems.bundleCount.push(`${where("S")}: 구획 문장 수 성격 ${other.personalityTexts.length}/${baseSections.personality.length}·재물 ${other.wealthTexts.length}/${baseSections.wealth.length}(관측/기준)`);
          }

          const subtypeItems = creator.reactionItems.filter((item) => item.itemKey.startsWith(`${SUBTYPE_SYSTEM}:`));
          const strayItems = missingFrom(subtypeItems.map((item) => item.text), ownP);
          const merged = new Set([...subtypeItems.map((item) => item.text), ...creator.subtypePersonality]);
          const otherSet = new Set(other.subtypePersonality);
          const mergeSame = merged.size === otherSet.size && [...merged].every((text) => otherSet.has(text));
          // axis-only 결과는 새 규칙(epic-20261116-i2)에서 세부형 항목을 하나 가진다. 둘 이상이면 어긋난다.
          if (strayItems.length > 0 || !mergeSame || (result.kind === "axis-only" && subtypeItems.length > 1)) {
            problems.creatorBundle.push(`${where("C")}: 세부형 항목 ${subtypeItems.length}개(목록 밖 글 ${strayItems.length}개) 항목+묶음 ${merged.size}개 / 다른 브라우저 묶음 ${otherSet.size}개`);
          }
        } else {
          const baseP = baseSections.personality.map(({ text }) => text);
          const baseW = baseSections.wealth.map(({ text }) => text);
          // ADR-0053 2.2(epic-20261116-i4): 나눌 수 없는 대유형 결과는 공용 문장 자리에서 유형 페이지 새 문장을 따른다.
          // 그래서 기준과 글이 다른 문장은 기준 쪽이 대유형 공용 문장이고 지금 쪽이 그 유형 페이지 다섯 절 문장일 때만 허용한다.
          // 나머지 문장과 문장 수는 기준과 같아야 한다(TC-epic-20261116-i4-002 「나눌 수 없는 대유형 결과에서 before 와 글이 다른 문장」).
          const pagePool = new Set(TYPE_PAGE_SECTIONS.flatMap((section) => typePageSentences(typeKey, section, locale)));
          const followsBase = (base: typeof baseSections.personality, section: "personality" | "wealth", observedTexts: readonly string[]): boolean => {
            const rest = [...observedTexts];
            const changed: typeof base = [];
            for (const sentence of base) {
              const at = rest.indexOf(sentence.text);
              if (at >= 0) rest.splice(at, 1);
              else changed.push(sentence);
            }
            return changed.length === rest.length && changed.every(({ source }) => isTypeSentenceSource(source, section)) && rest.every((text) => pagePool.has(text));
          };
          // 양쪽이 모두 비면 같은 모음 대조가 거짓 통과하므로 견줄 글이 있는지 먼저 본다.
          if (baseP.length === 0 || baseW.length === 0 || other.personalityTexts.length === 0 || other.wealthTexts.length === 0) {
            problems.undividedTexts.push(`${where("S")}: 견줄 글이 비었다(기준 성격 ${baseP.length}·재물 ${baseW.length} 관측 성격 ${other.personalityTexts.length}·재물 ${other.wealthTexts.length})`);
          }
          for (const { context, observed } of views) {
            if (observed.subtypePersonality.length + observed.subtypeWealth.length > 0) problems.code.push(`${where(context)}: 나눌 수 없는 대유형인데 묶음 글이 있다(성격 ${observed.subtypePersonality.length}·재물 ${observed.subtypeWealth.length})`);
            if (!followsBase(baseSections.wealth, "wealth", observed.wealthTexts)) problems.undividedTexts.push(`${where(context)}: 재물 글이 기준이나 유형 페이지 문장 따름과 다르다(${observed.wealthTexts.length}/${baseW.length}개)`);
          }
          if (!followsBase(baseSections.personality, "personality", other.personalityTexts)) problems.undividedTexts.push(`${where("S")}: 성격 글이 기준이나 유형 페이지 문장 따름과 다르다(${other.personalityTexts.length}/${baseP.length}개)`);
          // 만든 브라우저는 성격 문장 일부가 반응 항목으로 옮겨 간다. 반응 항목 글도 같은 조건에서만 기준과 다를 수 있다.
          const creatorPool = [...creator.personalityTexts, ...creator.reactionItems.map((item) => item.text)];
          const strayCreator = missingFrom(creator.personalityTexts, baseP).filter((text) => !pagePool.has(text));
          const lostBase = baseSections.personality.filter(({ text, source }) => !creatorPool.includes(text) && !isTypeSentenceSource(source, "personality"));
          if (strayCreator.length > 0 || lostBase.length > 0) {
            problems.undividedTexts.push(`${where("C")}: 성격 글이 기준 글·유형 페이지 문장 안에 있지 않거나(${strayCreator.length}개) 공용 문장 밖 기준 글이 본문·반응 항목에 없다(${lostBase.length}개)`);
          }
        }
      }
    }
    problems.diffUndivided.push(...diffUndivided(before, after));

    const counts = `견준 픽스처 수 subtype-trait ${compared["subtype-trait"].size} / axis-only ${compared["axis-only"].size} / undivided ${compared.undivided.size} (L ${origins.L}·N ${origins.N} 결과)`;
    console.log(`TC-epic-20261116-002 ${counts}`);

    expect(compared["subtype-trait"].size, "subtype-trait 갈래 견준 픽스처 수").toBeGreaterThan(0);
    expect(compared["axis-only"].size, "axis-only 갈래 견준 픽스처 수").toBeGreaterThan(0);
    // 나눌 수 없는 대유형이 하나도 없을 때만 undivided 갈래가 견줄 것 없이 지나간다.
    if (TYPE_KEYS.some((typeKey) => !isDividedType(typeKey))) expect(compared.undivided.size, "undivided 갈래 견준 픽스처 수").toBeGreaterThan(0);

    // 묶음마다 어긋난 곳 수를 한 메시지에 모은다. 실패가 한 건이라 출력이 짧고 모든 묶음의 결과가 한 화면에 남는다.
    const groups = Object.keys(GROUP_TITLE) as Group[];
    const failed = groups.filter((group) => problems[group].length > 0);
    const perGroup = groups.map((group) => `${group} ${problems[group].length}`).join(" / ");
    const firstFailed = failed[0];
    const detail = firstFailed === undefined ? "" : `첫 어긋난 묶음 ${firstFailed}(${GROUP_TITLE[firstFailed]}) 앞 둘: ${problems[firstFailed].slice(0, 2).join(" | ")}`;
    expect(failed.length, `${counts}. 묶음별 어긋난 곳 수: ${perGroup}. ${detail}`).toBe(0);
  });
});
