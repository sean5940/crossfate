// @vitest-environment node
/**
 * TC-epic-20261116-i2-005(integration): 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고 겹치지 않던 문장은 그대로이며
 * 나눌 수 없는 대유형 결과가 그 문장을 따르고 세부형 문장과 같은 문장이 없다.
 *
 * 머리 단언: 기준의 유형 페이지 문장 목록, 정규화 함수, 겹침 정리가 실제로 있었는지, `overlapGroups` 거짓 통과 방지, F 머리 단언.
 * Key 상수와 `typePageUxKey` 를 견주는 단언은 `typePageUxKey` 를 이 TC 를 소유한 task(유형 페이지 구현)가 만들기 때문에
 * 머리가 아니라 본문 첫 묶음(`uxKey`)에서 견준다. 머리에 두면 그 함수가 생기기 전에 이 파일이 머리에서 멈춘다(구현 문서에 적었다).
 * 본문은 로캘·유형마다 어긋난 곳을 묶음별로 모아 단언 하나로 견준다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seedFixtureResults } from "./support/fixture-results";
import { LOCALES, R0, SECTIONS, TYPE_PAGE_KEYS, loadAxes, loadNarrate } from "./support/heads";
import { enableBaseRenderEnv } from "./support/regression-after";
import { overlapGroups, positionLabel, type PageLists, type Position } from "./support/overlap";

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

type Group = "uxKey" | "pageElements" | "pageText" | "overlapPairs" | "overlapsFn" | "unchanged" | "oneKept" | "lengths" | "undivided" | "subtypeShared" | "style";

const GROUP_TITLE: Record<Group, string> = {
  uxKey: "Key 상수와 typePageUxKey 가 같은 문자열이 아니다",
  pageElements: "유형 페이지의 두 Key 요소가 정확히 1개씩이 아니다",
  pageText: "페이지 요소 글이 typePageSentences 와 다르다",
  overlapPairs: "정규화 문장이 같은 위치쌍이 남아 있다",
  overlapsFn: "typePageOverlaps() 가 빈 목록이 아니다",
  unchanged: "before 에서 겹치지 않던 위치의 문장이 달라졌다",
  oneKept: "before 에서 겹쳤던 묶음이 정확히 한 위치만 그대로가 아니다",
  lengths: "typePageSentences 와 sharedTypeSentences 의 목록 길이가 다르다",
  undivided: "나눌 수 없는 대유형 결과 문장이 유형 페이지 문장을 따르지 않는다",
  subtypeShared: "고친·나눌 수 없는 유형 문장이 세부형 문장과 같은 문장을 갖는다",
  style: "새로 쓴 문장이 해요체·문체 검사를 어긴다",
};
const GROUP_ORDER = Object.keys(GROUP_TITLE) as Group[];

async function renderTypePage(locale: "ko" | "en", typeKey: string): Promise<string | null> {
  const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { toSlug } = await import("@/lib/typeSlug");
  const { ReactDOMServer } = await import("../open-to-unlock/support/web-modules");
  const { typeNames } = await loadNarrate();
  const name = typeNames(locale)[typeKey as keyof ReturnType<typeof typeNames>]?.name;
  if (name === undefined) return null;
  const page = await TypePage({ params: Promise.resolve({ locale, slug: toSlug(name) }) });
  const stream = await ReactDOMServer.renderToReadableStream(withI18nProvider(locale, page) as Parameters<typeof ReactDOMServer.renderToReadableStream>[0]);
  await stream.allReady;
  return new Response(stream).text();
}

describe("유형 페이지 문장 겹침", () => {
  it("TC-epic-20261116-i2-005 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고 겹치지 않던 문장은 그대로이며 나눌 수 없는 대유형 결과가 그 문장을 따르고 세부형 문장과 같은 문장이 없다", async () => {
    const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { isTypeSentenceSource, typeSentenceIndexOf, WEALTH_SECTION_ID } = await import("@/server/result-view/subtypes");
    const { TYPE_KEYS, SUBTYPES_PER_TYPE, computeAxes, isDividedType } = await loadAxes();
    const { normalizeSentenceForOverlap, sharedTypeSentences, subtypeSentences, typePageSentences, typePageOverlaps } = await loadNarrate();
    const { JSDOM } = await import("jsdom");
    const before = await readSubtypeRegressionBase();
    const beforeLists = before.typePageSentences as unknown as PageLists;

    // 머리: 기준이 로캘 둘·TYPE_KEYS 32 키 전부를 담고 칸마다 성격·재물 문장 목록이 비어 있지 않다.
    const badCells: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          if ((beforeLists[locale]?.[typeKey]?.[section]?.length ?? 0) === 0) badCells.push(`${locale}/${typeKey}/${section}`);
        }
      }
    }
    expect(badCells, "머리: before.typePageSentences 의 비었거나 없는 칸").toEqual([]);

    // 머리: 정규화 함수
    expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리: 한국어 구두점·공백 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
    expect(normalizeSentenceForOverlap(" Money comes. ", "en"), "머리: 영어 소문자·구두점 정규화").toBe(normalizeSentenceForOverlap("money comes", "en"));

    // 머리: 겹침 정리가 실제로 있었다. 어느 로캘이든 before 에서 겹친 묶음이 1 이상이어야 한다.
    const beforeGroups = await overlapGroups(beforeLists);
    const groupCount = (locale: string) => [...beforeGroups.keys()].filter((groupKey) => groupKey.startsWith(`${locale}|`)).length;
    expect(groupCount("ko") + groupCount("en"), "머리: 겹침 0 — REQ-epic-20261116-i2-004 deprecated CR 대상").toBeGreaterThanOrEqual(1);

    // 머리: 거짓 통과 방지. 기준에서는 겹침 묶음이 모두 위치 셋 이상이라(지금 기준은 묶음마다 16곳) 서로 다른 두 묶음에서 한 위치씩 골라
    // 같은 새 문장으로 바꾸면 원래 묶음은 겹침으로 남고 새 묶음이 하나 생겨 묶음 수가 1 늘어난다.
    const koGroups = [...beforeGroups].filter(([groupKey, positions]) => groupKey.startsWith("ko|") && positions.length >= 3);
    expect(koGroups.length, "머리: 위치 셋 이상인 ko 겹침 묶음 수").toBeGreaterThanOrEqual(2);
    const copy = structuredClone(beforeLists) as Record<string, Record<string, Record<string, string[]>>>;
    for (const [, positions] of koGroups.slice(0, 2)) {
      const p = positions[0]!;
      copy.ko![p.typeKey]![p.section]![p.index] = "거짓 통과 방지를 위해 시험이 새로 만든 문장이에요";
    }
    expect((await overlapGroups(copy as PageLists)).size, "머리: 두 묶음의 위치 하나씩을 같은 새 문장으로 바꾼 사본의 겹침 묶음 수").toBe(beforeGroups.size + 1);

    // 머리: F 머리 단언
    const fixtures = await subtypeKindFixtures();
    await expectFixtureHead(fixtures);

    const problems = Object.fromEntries(GROUP_ORDER.map((group) => [group, [] as string[]])) as Record<Group, string[]>;

    // uxKey: Key 상수와 typePageUxKey 가 같은 문자열이다.
    const uxModule = (await import("@/server/type-pages/ux-key")) as Record<string, unknown>;
    const typePageUxKey = uxModule.typePageUxKey;
    if (typeof typePageUxKey !== "function") problems.uxKey.push("typePageUxKey 가 server/type-pages/ux-key.ts 에 없다");
    else {
      for (const element of ["personality_section", "wealth_section"] as const) {
        const value = (typePageUxKey as (name: string) => string)(element);
        if (value !== TYPE_PAGE_KEYS[element]) problems.uxKey.push(`${element}: ${value} / ${TYPE_PAGE_KEYS[element]}`);
      }
    }

    // 지금 문장 목록과 페이지.
    const nowLists: Record<string, Record<string, Record<string, readonly string[]>>> = {};
    for (const locale of LOCALES) {
      nowLists[locale] = {};
      for (const typeKey of TYPE_KEYS) {
        const lists = Object.fromEntries(SECTIONS.map((section) => [section, typePageSentences(typeKey, section, locale)]));
        nowLists[locale]![typeKey] = lists;
        for (const section of SECTIONS) {
          if (lists[section]!.length !== sharedTypeSentences(typeKey, section, locale).length) problems.lengths.push(`${locale}/${typeKey}/${section}`);
        }
        const html = await renderTypePage(locale, typeKey).catch((error: unknown) => `렌더 실패: ${error instanceof Error ? error.message : String(error)}`);
        for (const section of SECTIONS) {
          const key = TYPE_PAGE_KEYS[`${section}_section` as keyof typeof TYPE_PAGE_KEYS];
          const dom = new JSDOM(html ?? "");
          const elements = Array.from(dom.window.document.querySelectorAll(`[data-ux-key="${key}"]`));
          dom.window.close();
          if (elements.length !== 1) {
            problems.pageElements.push(`${locale}/${typeKey}/${section}: Key 요소 ${elements.length}개${html === null ? "(페이지 없음)" : ""}`);
            continue;
          }
          const squash = (text: string) => normalizeSentenceForOverlap(text, locale).replace(/\s+/g, "");
          if (squash(elements[0]!.textContent ?? "") !== squash(lists[section]!.join(" "))) problems.pageText.push(`${locale}/${typeKey}/${section}`);
        }
      }
    }

    // (가)(나) 겹침
    const nowGroups = await overlapGroups(nowLists as unknown as PageLists);
    for (const [groupKey, positions] of nowGroups) problems.overlapPairs.push(`${groupKey}: ${positions.map(positionLabel).join(", ")}`);
    const reported = typePageOverlaps();
    for (const overlap of reported) problems.overlapsFn.push(JSON.stringify(overlap));

    // (다) 위치마다 before 문장과 지금 문장을 견준다.
    const fixPositions: { locale: "ko" | "en"; position: Position; text: string }[] = [];
    for (const locale of LOCALES) {
      const changedLabels = new Set<string>();
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          beforeLists[locale]![typeKey]![section]!.forEach((text, index) => {
            const position = { typeKey, section, index };
            const now = nowLists[locale]![typeKey]![section]![index];
            if (now !== text) {
              changedLabels.add(positionLabel(position));
              fixPositions.push({ locale, position, text: now ?? "" });
            }
            if (!inGroupFor(beforeGroups, locale, position) && now !== text) problems.unchanged.push(`${locale}/${positionLabel(position)}: "${text}" → "${now}"`);
          });
        }
      }
      for (const [groupKey, positions] of beforeGroups) {
        if (!groupKey.startsWith(`${locale}|`)) continue;
        const kept = positions.filter((position) => !changedLabels.has(positionLabel(position)));
        if (kept.length !== 1 || positionLabel(kept[0]!) !== positionLabel(positions[0]!)) {
          problems.oneKept.push(`${groupKey}: 그대로인 위치 [${kept.map(positionLabel).join(", ")}] 첫 위치 ${positionLabel(positions[0]!)}`);
        }
      }
    }

    // (라) F 의 undivided 결과(ko·en). 견준 유형 문장 수를 세어 빈 순회로 통과하지 않게 한다.
    let comparedTypeSentences = 0;
    const undividedFixtures = fixtures.filter((candidate) => candidate.kind === "undivided");
    for (const fixture of undividedFixtures) {
      const typeKey = computeAxes(fixture.input).typeKey;
      for (const locale of LOCALES) {
        const reading = await buildResultReading(fixture.input, locale, R0());
        const wealth = reading.sections.find((section) => section.kind === "sentences" && section.id === WEALTH_SECTION_ID);
        const lists = {
          personality: [...reading.personality.features, ...reading.personality.others],
          wealth: wealth?.kind === "sentences" ? [...wealth.sentences] : [],
        };
        for (const section of SECTIONS) {
          lists[section].forEach((sentence, index) => {
            const where = `${fixture.id} ${locale} ${section}#${index}`;
            if (isTypeSentenceSource(sentence.source, section)) {
              comparedTypeSentences += 1;
              const at = typeSentenceIndexOf(sentence.source, section);
              const expected = at === null ? undefined : typePageSentences(typeKey, section, locale)[at];
              if (sentence.text !== expected) problems.undivided.push(`${where}: "${sentence.text}" / 페이지 "${expected}"`);
            } else if (sentence.text !== before.personal[fixture.id]?.[locale]?.subtypeSections[section][index]?.text) {
              problems.undivided.push(`${where}: 유형 문장이 아닌 문장이 기준과 다르다`);
            }
          });
        }
      }
    }

    // (마) 고친 위치와 나눌 수 없는 대유형의 페이지 문장 전부를 세부형 문장 묶음과 견준다.
    for (const locale of LOCALES) {
      const subtypeSet = new Set<string>();
      for (const typeKey of TYPE_KEYS.filter((candidate) => isDividedType(candidate))) {
        for (let n = 1; n <= SUBTYPES_PER_TYPE; n += 1) {
          for (const section of SECTIONS) for (const text of subtypeSentences(typeKey, n as 1 | 2, section, locale)) subtypeSet.add(normalizeSentenceForOverlap(text, locale));
        }
      }
      const candidates = [
        ...fixPositions.filter((item) => item.locale === locale).map((item) => ({ where: `${positionLabel(item.position)}(고친 위치)`, text: item.text })),
        ...TYPE_KEYS.filter((typeKey) => !isDividedType(typeKey)).flatMap((typeKey) => SECTIONS.flatMap((section) => nowLists[locale]![typeKey]![section]!.map((text, index) => ({ where: `${typeKey}/${section}/${index}(나눌 수 없는 대유형)`, text })))),
      ];
      for (const candidate of candidates) {
        if (subtypeSet.has(normalizeSentenceForOverlap(candidate.text, locale))) problems.subtypeShared.push(`${locale} ${candidate.where}: "${candidate.text}"`);
      }
    }

    // 새로 쓴 한국어 문장: 해요체·문체 검사·금지 부사
    const { findStyleViolations } = await import("@/server/results/style-rules");
    const { findFormalEndings } = await import("@/lib/copy/haeyo");
    for (const item of fixPositions.filter((candidate) => candidate.locale === "ko")) {
      const hits = findStyleViolations(item.text).map((hit) => hit.ruleId);
      const formal = findFormalEndings(item.text);
      const banned = ["반드시", "틀림없이", "확실히"].filter((word) => item.text.includes(word));
      if (hits.length > 0 || formal.length > 0 || banned.length > 0) problems.style.push(`${positionLabel(item.position)}: 규칙 ${hits} 격식체 ${formal.length}건 금지어 ${banned}`);
    }

    const failed = GROUP_ORDER.filter((group) => problems[group].length > 0);
    const perGroup = GROUP_ORDER.map((group) => `${group} ${problems[group].length}`).join(" / ");
    const firstFailed = failed[0];
    const detail = firstFailed === undefined ? "" : `첫 어긋난 묶음 ${firstFailed}(${GROUP_TITLE[firstFailed]}) 앞 다섯: ${problems[firstFailed].slice(0, 5).join(" | ")}`;
    console.log(`TC-epic-20261116-i2-005 before 겹침 묶음 ko ${groupCount("ko")} en ${groupCount("en")} / 지금 겹침 묶음 ${nowGroups.size} / 고친 위치 ${fixPositions.length} / undivided 픽스처 ${undividedFixtures.length}·견준 유형 문장 ${comparedTypeSentences}`);
    if (TYPE_KEYS.some((typeKey) => !isDividedType(typeKey))) {
      expect(comparedTypeSentences, "(라) 견준 나눌 수 없는 대유형 결과의 유형 문장 수").toBeGreaterThan(0);
    }
    expect(failed.length, `묶음별 어긋난 곳 수: ${perGroup}. ${detail}`).toBe(0);
  });
});

function inGroupFor(groups: ReadonlyMap<string, readonly Position[]>, locale: string, position: Position): boolean {
  for (const [groupKey, positions] of groups) {
    if (groupKey.startsWith(`${locale}|`) && positions.some((candidate) => positionLabel(candidate) === positionLabel(position))) return true;
  }
  return false;
}
