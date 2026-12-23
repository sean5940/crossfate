// @vitest-environment node
/**
 * TC-epic-20261116-i4-001(integration): 유형 페이지 32장(ko·en)의 다섯 절 문장에 같은 문장이 0쌍이고
 * 나눌 수 없는 대유형 결과의 공용 문장이 shared_sentences 안에서 유형 페이지 같은 절 문장을 따르며 세부형 문장과 같지 않다.
 *
 * 머리 단언(통과해야 한다, `beforeAll`): 절 목록 / 기준 문장 목록의 모양 / 정규화 동치 / `overlapGroups` 거짓 통과 방지 /
 * 레지스트리 Key 상수 / F 머리 / 겹침 수 진단 줄. 머리는 다른 task 몫 값(바뀐 문장·`followTypePageSentences`·`sharedSentenceRuns` 결과)을 견주지 않는다.
 * 본문은 TC 하나에 `it` 하나다. 관측 (가)~(바)를 `expect.soft` 로 모두 단언해 한 관측이 실패해도 나머지가 계속 돈다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seededFixtures, type FixtureResult } from "./support/fixture-results";
import { EXPECTED_SECTIONS, LOCALES, R0, SHARED_SENTENCES_KEY_REG, loadAxes, loadNarrate, squash, type Locale, type Section } from "./support/heads";
import { falsePassCases, overlapGroups, overlapStats, positionLabel, type PageLists, type Position } from "./support/overlap";
import { readResultScreen, renderResultHtml } from "./support/result-screen";
import { enableEnglishEnv, findFiveSections, renderTypePage } from "./support/type-page";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

const ID = "TC-epic-20261116-i4-001";
const FOUR_NAMES = ["구름을 딛는 매", "새벽의 제비", "밤의 부엉이", "안개 속 여우"] as const;
type NowLists = Record<Locale, Record<string, Record<Section, readonly string[]>>>;

let before: Awaited<ReturnType<typeof readBefore>>;
let now: NowLists;

async function readBefore() {
  const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
  return readSubtypeRegressionBase();
}

async function readNow(): Promise<NowLists> {
  const { TYPE_KEYS } = await loadAxes();
  const { typePageSentences } = await loadNarrate();
  const lists = { ko: {}, en: {} } as NowLists;
  for (const locale of LOCALES) {
    for (const typeKey of TYPE_KEYS) {
      lists[locale][typeKey] = Object.fromEntries(EXPECTED_SECTIONS.map((section) => [section, typePageSentences(typeKey, section, locale)])) as Record<Section, readonly string[]>;
    }
  }
  return lists;
}

/** `typePageUxKey` 를 부른다. 함수가 없거나 던지면 기대값과 다른 문자열을 돌려 단언에서 실패하게 한다. */
async function uxKeyOf(element: "personality_section" | "wealth_section"): Promise<string> {
  try {
    const { typePageUxKey } = await import("@/server/type-pages/ux-key");
    return typePageUxKey(element);
  } catch (error) {
    return `<typePageUxKey 호출 실패: ${error instanceof Error ? error.message : String(error)}>`;
  }
}

async function fourTypeKeys(): Promise<Record<string, string | undefined>> {
  const { TYPE_KEYS } = await loadAxes();
  const { typeNames } = await loadNarrate();
  const names = typeNames("ko");
  return Object.fromEntries(FOUR_NAMES.map((name) => [name, TYPE_KEYS.find((typeKey) => names[typeKey]?.name === name)]));
}

function describeOverlaps(groups: ReadonlyMap<string, readonly Position[]>): string[] {
  return [...groups].map(([groupKey, positions]) => `${groupKey} @ ${positions.map(positionLabel).join(", ")}`);
}

/** 머리 단언이다. `beforeAll` 에서 돈다. 머리가 통과해야 본문이 자기 단언까지 간다. */
async function headChecks(): Promise<void> {
  const { TYPE_KEYS } = await loadAxes();
  const { TYPE_PAGE_SECTIONS, normalizeSentenceForOverlap } = await loadNarrate();
  before = await readBefore();
  now = await readNow();

  // 다섯 절 목록과 기준 파일의 모양이다.
  expect([...TYPE_PAGE_SECTIONS], "머리: TYPE_PAGE_SECTIONS").toEqual(["personality", "love", "career", "wealth", "flow"]);
  const lists = before.typePageSentences as unknown as PageLists;
  expect(Object.keys(lists).sort(), "머리: 기준 파일 로캘").toEqual([...LOCALES].sort());
  expect(TYPE_KEYS.length, "머리: 유형 키 수").toBe(32);
  const badCells: string[] = [];
  for (const locale of LOCALES) {
    for (const typeKey of TYPE_KEYS) {
      for (const section of EXPECTED_SECTIONS) {
        if ((lists[locale]?.[typeKey]?.[section]?.length ?? 0) === 0) badCells.push(`${locale}/${typeKey}/${section}`);
      }
    }
  }
  expect(badCells, "머리: 기준 파일의 비었거나 없는 칸").toEqual([]);

  // 정규화가 구두점·공백·영어 대소문자 차이를 같은 문장으로 본다.
  expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리: 한국어 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
  expect(normalizeSentenceForOverlap(" Money comes. ", "en"), "머리: 영어 정규화").toBe(normalizeSentenceForOverlap("money comes", "en"));

  // 두 위치를 같은 새 문장으로 바꾼 사본 셋마다 overlapGroups 의 묶음이 1 늘어난다.
  const baseSize = (await overlapGroups(lists)).size;
  for (const locale of LOCALES) {
    for (const { name, lists: copy } of await falsePassCases(lists, locale)) {
      expect(copy, `머리: ${name} 를 만들 수 없다(겹치지 않는 위치가 모자란다)`).not.toBeNull();
      expect((await overlapGroups(copy!)).size, `머리: ${name}`).toBe(baseSize + 1);
    }
  }

  // 레지스트리 Key 상수가 구현 상수와 같다.
  const { SHARED_SENTENCES_UX_KEY } = await import("@/components/result-layout/shared-sentences");
  expect(SHARED_SENTENCES_UX_KEY, "머리: 레지스트리 Key 상수").toBe(SHARED_SENTENCES_KEY_REG);

  // F 머리.
  await expectFixtureHead((await seededFixtures()).fixtures);

  // 진단 줄이다(단언하지 않는다).
  const stats = overlapStats(await overlapGroups(lists));
  console.log(`${ID} before 겹침 진단: ${LOCALES.map((locale) => `${locale} 묶음 ${stats[locale]?.groups ?? 0} 위치 ${stats[locale]?.positions ?? 0} 절별 ${JSON.stringify(stats[locale]?.bySection ?? {})}`).join(" / ")}`);
  const keys = await fourTypeKeys();
  const beforeGroups = await overlapGroups(lists);
  const fourLines = FOUR_NAMES.map((name) => {
    const typeKey = keys[name];
    const counts = LOCALES.map((locale) => {
      let positions = 0;
      for (const [groupKey, group] of beforeGroups) {
        if (groupKey.startsWith(`${locale}|`)) positions += group.filter((position) => position.typeKey === typeKey).length;
      }
      return `${locale} ${positions}`;
    });
    return `「${name}」(${typeKey ?? "찾지 못함"}) 겹친 위치 ${counts.join(" ")}`;
  });
  console.log(`${ID} before 네 장 진단: ${fourLines.join(" / ")}`);
}

interface Displayed {
  text: string;
  sectionId: string;
  pageSection: string;
  inShared: boolean;
  typeSource: boolean;
  typeIndex: number | null;
  source: { system: string; verdict: string; slot: number } | null;
}

/** 결과 한 건의 한 로캘 화면을 읽어 공용 문장 관측 여섯 갈래의 어긋난 곳을 모은다. */
async function analyzeResult(result: FixtureResult, locale: Locale, subtypeSet: ReadonlySet<string>) {
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { followTypePageSentences, RESULT_SECTION_TYPE_PAGE_SECTION } = await import("@/server/result-view/follow-type-page");
  const { isTypeSentenceSource, typeSentenceIndexOf } = await import("@/server/result-view/subtypes");
  const { sharedSentenceRuns } = await import("@/components/result-layout/shared-sentences");
  const { typePageSentences, normalizeSentenceForOverlap } = await loadNarrate();
  const where = `${result.resultId} ${locale}`;
  const problems = { judge: [] as string[], list: [] as string[], page: [] as string[], runs: [] as string[], outside: [] as string[], shape: [] as string[], subtype: [] as string[] };

  const base = await buildResultReading(result.input, locale, R0());
  const reading = followTypePageSentences(base, base.typeKey);
  const mapping = RESULT_SECTION_TYPE_PAGE_SECTION as Readonly<Record<string, string>>;
  const sectionIds = Object.keys(mapping);
  const pool = (sectionId: string) => {
    if (sectionId === "personality_features") return [...reading.personality.features, ...reading.personality.others];
    const section = reading.sections.find((candidate) => candidate.id === sectionId);
    return section?.kind === "sentences" ? [...section.sentences] : [];
  };
  const pools = new Map(sectionIds.map((sectionId) => [sectionId, [...pool(sectionId)]]));

  const screen = readResultScreen(await renderResultHtml(result.resultId, locale), sectionIds);

  // 구획 본문 글을 읽기의 문장과 글로 맞춰 출처를 붙인다. 화면 순서를 그대로 둔다.
  const throwing = new Set<string>();
  const safe = <T>(section: string, run: () => T, fallback: T): T => {
    try {
      return run();
    } catch (error) {
      throwing.add(`${section}: ${error instanceof Error ? error.constructor.name : "throw"}`);
      return fallback;
    }
  };
  const displayed: Displayed[] = [];
  for (const sentence of screen.sentences) {
    if (sentence.sectionId === null) continue;
    const pageSection = mapping[sentence.sectionId]!;
    const candidates = pools.get(sentence.sectionId)!;
    const at = candidates.findIndex((candidate) => candidate.text === sentence.text);
    const matched = at === -1 ? undefined : candidates.splice(at, 1)[0];
    const source = matched?.source ?? null;
    const typeSource = source === null ? false : safe(pageSection, () => isTypeSentenceSource(source, pageSection as never), false);
    const typeIndex = source === null || !typeSource ? null : safe(pageSection, () => typeSentenceIndexOf(source, pageSection as never), null);
    if (matched === undefined) problems.list.push(`${where} ${pageSection}: 화면 글 "${sentence.text}" 이 읽기 문장에 없다`);
    displayed.push({ text: sentence.text, sectionId: sentence.sectionId, pageSection, inShared: sentence.inShared, typeSource, typeIndex, source });
  }
  for (const note of throwing) problems.judge.push(`${where} 대응 절 판정 함수가 던졌다(${note})`);

  const expected = displayed.filter((item) => item.typeSource).map((item) => item.text);
  const observed = screen.sharedBlocks.flatMap((block) => block.texts);
  if (JSON.stringify(expected) !== JSON.stringify(observed)) {
    problems.list.push(`${where}: 묶음 안 글 ${observed.length}개 / 공용 문장 목록 ${expected.length}개`);
  }

  for (const item of displayed) {
    if (!item.typeSource || !item.inShared) continue;
    const list = typePageSentences(base.typeKey, item.pageSection as never, locale);
    const want = item.typeIndex === null ? undefined : list[item.typeIndex];
    if (want === undefined || normalizeSentenceForOverlap(want, locale) !== normalizeSentenceForOverlap(item.text, locale)) {
      problems.page.push(`${where} ${item.pageSection}#${item.typeIndex}: 화면 "${item.text}" / 유형 페이지 "${want}"`);
    }
  }

  const runCount = sectionIds.reduce((sum, sectionId) => {
    const list = displayed.filter((item) => item.sectionId === sectionId).map((item) => ({ source: item.source ?? { system: "", verdict: "", slot: -1 } }));
    return sum + sharedSentenceRuns(list, true).length;
  }, 0);
  if (screen.sharedBlocks.length !== runCount) problems.runs.push(`${where}: 묶음 ${screen.sharedBlocks.length}개 / sharedSentenceRuns 구간 ${runCount}개`);

  const outside = displayed.filter((item) => item.typeSource && !item.inShared).length;
  if (outside > 0) problems.outside.push(`${where}: 묶음 밖 공용 문장 ${outside}개`);

  for (const [index, block] of screen.sharedBlocks.entries()) {
    const isContents = block.className.split(/\s+/).includes("contents");
    if (block.directText !== "" || !isContents) problems.shape.push(`${where} 묶음#${index}: 직접 글 "${block.directText}" class "${block.className}"`);
  }

  for (const text of observed) {
    if (subtypeSet.has(normalizeSentenceForOverlap(text, locale))) problems.subtype.push(`${where}: 공용 문장이 세부형 문장과 같다 "${text}"`);
  }
  return { problems, expectedCount: expected.length, blockCount: screen.sharedBlocks.length };
}

/** 나눌 수 있는 대유형 결과 한 건의 한 로캘 화면에서 묶음 수와 `sharedSentenceRuns(…, false)` 구간 수를 읽는다. */
async function analyzeDivided(result: FixtureResult, locale: Locale) {
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { followTypePageSentences, RESULT_SECTION_TYPE_PAGE_SECTION } = await import("@/server/result-view/follow-type-page");
  const { sharedSentenceRuns } = await import("@/components/result-layout/shared-sentences");
  const base = await buildResultReading(result.input, locale, R0());
  const reading = followTypePageSentences(base, base.typeKey);
  const sectionIds = Object.keys(RESULT_SECTION_TYPE_PAGE_SECTION);
  const screen = readResultScreen(await renderResultHtml(result.resultId, locale), sectionIds);
  let runs = 0;
  for (const sectionId of sectionIds) {
    const list = sectionId === "personality_features" ? [...reading.personality.features, ...reading.personality.others] : (reading.sections.find((section) => section.id === sectionId) as { sentences?: readonly { source: { system: string; verdict: string; slot: number } }[] } | undefined)?.sentences ?? [];
    runs += sharedSentenceRuns(list, false).length;
  }
  return { blocks: screen.sharedBlocks.length, runs, sentences: screen.sentences.length };
}

describe("유형 페이지 다섯 절 문장 겹침", () => {
  beforeAll(() => {
    // 영어 판 렌더에 필요한 환경이다. 끝에서 되돌린다.
    enableEnglishEnv();
  });
  beforeAll(headChecks);
  afterAll(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it(`${ID} 다섯 절 문장 겹침 0쌍, 공용 문장 따라가기, 세부형 문장과 다름, 나눌 수 있는 대유형 결과의 묶음 없음`, async () => {
    const { TYPE_KEYS, SUBTYPE_SPEC } = await loadAxes();
    const { SUBTYPE_SENTENCES, TYPE_PAGE_FIXES, typePageFixTargets, typePageOverlaps, normalizeSentenceForOverlap } = await loadNarrate();
    const lists = before.typePageSentences as unknown as PageLists;
    const keys = { personality: await uxKeyOf("personality_section"), wealth: await uxKeyOf("wealth_section") };

    // (가) 로캘마다 32장을 서버 렌더해 다섯 절 문장을 읽고 typePageSentences 와 견준다.
    {
      const problems: string[] = [];
      for (const locale of LOCALES) {
        for (const typeKey of TYPE_KEYS) {
          const page = await renderTypePage(locale, typeKey);
          if (page.html === null) {
            problems.push(`${locale}/${typeKey}: 페이지를 렌더하지 못했다(${page.error})`);
            continue;
          }
          const found = findFiveSections(page.html, locale, keys);
          for (const section of EXPECTED_SECTIONS) {
            const where = `${locale}/${typeKey}/${section}`;
            const entry = found[section];
            if (entry.count !== 1 || entry.titleCount !== 1) {
              problems.push(`${where}: 절 본문 ${entry.count}곳 제목 ${entry.titleCount}곳(하나씩이어야 한다)`);
              continue;
            }
            if (entry.headingInsideKey) problems.push(`${where}: Key 요소가 절 제목 h2 를 포함한다`);
            const wantText = now[locale][typeKey]![section].join(" ");
            if ((await squash(entry.text, locale)) !== (await squash(wantText, locale))) problems.push(`${where}: 렌더한 글이 typePageSentences 와 다르다`);
          }
        }
      }
      expect.soft(problems.slice(0, 8), `(가) 어긋난 곳 ${problems.length}건(앞 여덟)`).toEqual([]);
    }

    // (나) 시험이 직접 160 칸의 문장 위치를 정규화해 같은 값의 위치쌍을 센다.
    {
      const groups = await overlapGroups(now as unknown as PageLists);
      const lines = describeOverlaps(groups);
      expect.soft(lines.slice(0, 5), `(나) 겹침 묶음 ${lines.length}개(로캘|정규화 문장 @ 위치들, 앞 다섯)`).toEqual([]);

      const fourKeys = Object.values(await fourTypeKeys());
      const fourHits = [...groups].flatMap(([groupKey, positions]) => positions.filter((position) => fourKeys.includes(position.typeKey)).map((position) => `${groupKey}@${positionLabel(position)}`));
      expect.soft(fourHits.slice(0, 5), `(나) 네 장(구름을 딛는 매·새벽의 제비·밤의 부엉이·안개 속 여우)에 든 겹친 위치 ${fourHits.length}개(앞 다섯)`).toEqual([]);
      expect.soft(fourKeys.filter((typeKey) => typeKey === undefined).length, "(나) 이름으로 찾지 못한 유형 수").toBe(0);

      const overlaps = typePageOverlaps();
      expect.soft(overlaps.map((overlap) => `${overlap.kind}:${overlap.locale}:${JSON.stringify(overlap.a)}`).slice(0, 5), `(나) typePageOverlaps() ${overlaps.length}건(앞 다섯)`).toEqual([]);

      for (const locale of LOCALES) {
        const fromFixes = new Set<string>();
        for (const [typeKey, bySection] of Object.entries(TYPE_PAGE_FIXES[locale])) {
          for (const [section, bySlot] of Object.entries(bySection ?? {})) {
            for (const index of Object.keys(bySlot ?? {})) fromFixes.add(`${typeKey}|${section}|${index}`);
          }
        }
        const fromTargets = new Set(typePageFixTargets(locale).map((target) => `${target.typeKey}|${target.section}|${target.index}`));
        const onlyFixes = [...fromFixes].filter((cell) => !fromTargets.has(cell));
        const onlyTargets = [...fromTargets].filter((cell) => !fromFixes.has(cell));
        expect.soft({ fixesOnly: onlyFixes.slice(0, 3), targetsOnly: onlyTargets.slice(0, 3) }, `(나) ${locale}: TYPE_PAGE_FIXES 칸 ${fromFixes.size}개 / typePageFixTargets 위치 ${fromTargets.size}개`).toEqual({ fixesOnly: [], targetsOnly: [] });
      }
    }

    // (다) 나눌 수 없는 대유형의 다섯 절 문장과 세부형 문장 묶음의 정규화 문장 교집합이 0이다.
    const subtypeSets = {} as Record<Locale, Set<string>>;
    {
      const hits: string[] = [];
      for (const locale of LOCALES) {
        const set = new Set<string>();
        for (const typeKey of TYPE_KEYS) {
          for (const pair of SUBTYPE_SENTENCES[locale][typeKey] ?? []) {
            for (const text of [...pair.personality, ...pair.wealth]) set.add(normalizeSentenceForOverlap(text, locale));
          }
        }
        subtypeSets[locale] = set;
        expect.soft(set.size, `(다) ${locale} 세부형 문장 집합 크기`).toBeGreaterThan(0);
        for (const typeKey of TYPE_KEYS) {
          if (SUBTYPE_SPEC[typeKey] !== null) continue;
          for (const section of EXPECTED_SECTIONS) {
            now[locale][typeKey]![section].forEach((text, index) => {
              if (set.has(normalizeSentenceForOverlap(text, locale))) hits.push(`${locale}/${typeKey}/${section}/${index}`);
            });
          }
        }
      }
      expect.soft(hits.slice(0, 5), `(다) 세부형 문장과 같은 나눌 수 없는 대유형 문장 ${hits.length}개(앞 다섯)`).toEqual([]);
    }

    const { results } = await seededFixtures();

    // (라) 나눌 수 없는 대유형 결과의 공유 문장 묶음을 ko·en 에서 읽는다.
    {
      const undivided = results.filter((result) => result.kind === "undivided");
      const total = { judge: [] as string[], list: [] as string[], page: [] as string[], runs: [] as string[], outside: [] as string[], shape: [] as string[], subtype: [] as string[] };
      let expectedCount = 0;
      let blockCount = 0;
      for (const result of undivided) {
        for (const locale of LOCALES) {
          const analysis = await analyzeResult(result, locale, subtypeSets[locale]);
          for (const key of Object.keys(total) as (keyof typeof total)[]) total[key].push(...analysis.problems[key]);
          expectedCount += analysis.expectedCount;
          blockCount += analysis.blockCount;
        }
      }
      console.log(`${ID} (라) 나눌 수 없는 대유형 결과 ${undivided.length}건 × 로캘 둘 / 공용 문장 ${expectedCount}개 / 묶음 ${blockCount}개`);
      if (TYPE_KEYS.some((typeKey) => SUBTYPE_SPEC[typeKey] === null)) {
        expect.soft(undivided.length, "(라) 나눌 수 없는 대유형 결과 수").toBeGreaterThan(0);
        // 공용 문장과 묶음이 하나도 없으면 아래 견줌이 모두 빈 목록끼리 같아 거짓 통과한다.
        expect.soft(expectedCount, "(라) 대응표에 든 구획의 공용 문장 수").toBeGreaterThan(0);
        expect.soft(blockCount, "(라) shared_sentences 묶음 수").toBeGreaterThan(0);
      } else {
        // 표에 나눌 수 없는 유형이 없으면 견줄 결과도 없어야 한다.
        expect.soft(undivided.length, "(라) 표에 나눌 수 없는 유형이 없을 때 나눌 수 없는 대유형 결과 수").toBe(0);
      }
      expect.soft(total.judge.slice(0, 4), `(라) 대응 절 판정 ${total.judge.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.list.slice(0, 4), `(라) 묶음 안 글과 공용 문장 목록 어긋남 ${total.list.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.page.slice(0, 4), `(라) 유형 페이지 같은 절 문장과 다른 곳 ${total.page.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.runs.slice(0, 4), `(라) 묶음 수와 sharedSentenceRuns 구간 수 어긋남 ${total.runs.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.outside.slice(0, 4), `(라) 묶음 밖 공용 문장 ${total.outside.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.shape.slice(0, 4), `(라) 묶음 요소 모양 ${total.shape.length}건(앞 넷)`).toEqual([]);
      expect.soft(total.subtype.slice(0, 4), `(라) 세부형 문장과 같은 공용 문장 ${total.subtype.length}건(앞 넷)`).toEqual([]);
    }

    // (마) 나눌 수 있는 대유형 결과에는 묶음 요소가 없고 sharedSentenceRuns(…, false) 가 빈 목록이다.
    {
      const divided = results.filter((result) => result.kind !== "undivided");
      const problems: string[] = [];
      for (const result of divided) {
        for (const locale of LOCALES) {
          const { blocks, runs, sentences } = await analyzeDivided(result, locale);
          if (blocks !== 0 || runs !== 0) problems.push(`${result.resultId} ${locale}: shared_sentences 요소 ${blocks}개 / 구간 ${runs}개`);
          // 화면이 비어 묶음 0개로 통과하지 않게 문장 줄이 있는지 함께 본다.
          if (sentences === 0) problems.push(`${result.resultId} ${locale}: section_sentence 줄이 0개다`);
        }
      }
      console.log(`${ID} (마) 나눌 수 있는 대유형 결과 ${divided.length}건 × 로캘 둘`);
      expect.soft(divided.length, "(마) 나눌 수 있는 대유형 결과 수").toBeGreaterThan(0);
      expect.soft(problems.slice(0, 4), `(마) 묶음이 있는 곳 ${problems.length}건(앞 넷)`).toEqual([]);
    }

    // (바) diffTypePageFixes 가 낸 달라진 위치의 문장이 문체·해요체 검사를 어기지 않는다.
    {
      const { diffTypePageFixes } = await import("@/test-support/subtype-regression");
      const { findStyleViolations } = await import("@/server/results/style-rules");
      const { findFormalEndings } = await import("@/lib/copy/haeyo");
      const paths = diffTypePageFixes(before, { ...before, typePageSentences: now } as typeof before);
      const changed = { ko: [] as { path: string; text: string }[], en: [] as { path: string; text: string }[] };
      for (const path of paths) {
        const [, locale, typeKey, section, index] = path.split(".");
        if ((locale !== "ko" && locale !== "en") || typeKey === undefined || section === undefined || index === undefined) continue;
        changed[locale].push({ path, text: now[locale][typeKey]?.[section as Section]?.[Number(index)] ?? "" });
      }
      const hadOverlap = [...(await overlapGroups(lists)).keys()];
      for (const locale of LOCALES) {
        // 기준에 겹침이 있었다면 달라진 위치가 있어야 한다. 0이면 아래 검사가 빈 목록을 훑어 늘 통과한다.
        if (hadOverlap.some((groupKey) => groupKey.startsWith(`${locale}|`))) {
          expect.soft(changed[locale].length, `(바) ${locale}: 기준에 겹침이 있었는데 달라진 위치가 0이다`).toBeGreaterThan(0);
        }
      }
      const problems: string[] = [];
      for (const { path, text } of changed.ko) {
        const hits = findStyleViolations(text).map((hit) => hit.ruleId);
        const formal = findFormalEndings(text);
        const banned = ["반드시", "틀림없이", "확실히"].filter((word) => text.includes(word));
        if (hits.length > 0 || formal.length > 0 || banned.length > 0) problems.push(`${path}: 문체 규칙 ${hits} 격식체 ${formal.length}건 금지어 ${banned}`);
      }
      for (const { path, text } of changed.en) {
        const banned = ["certain", "definitely", "guaranteed"].filter((word) => text.toLowerCase().includes(word));
        if (banned.length > 0) problems.push(`${path}: 단정 낱말 ${banned}`);
      }
      expect.soft(problems.slice(0, 5), `(바) 위반 ${problems.length}건 / 달라진 위치 ko ${changed.ko.length} en ${changed.en.length}(앞 다섯)`).toEqual([]);
    }
  });
});
