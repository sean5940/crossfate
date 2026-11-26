// @vitest-environment node
/**
 * TC-epic-20261116-i3-001(integration): 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고
 * 나눌 수 없는 대유형 결과가 그 문장을 따르며 고친 문장이 세부형 문장과 같지 않다.
 *
 * 머리 단언(통과해야 한다, 본문 묶음의 `beforeAll`): 기준 문장 목록이 빠짐없이 있다 / 정규화 동치 /
 * `overlapGroups` 거짓 통과 방지 / 겹침 수 진단 줄. 겹침 수는 머리에서 단언하지 않는다.
 * 본문 (가)~(바)는 서로 독립인 시험이라 한 단언에서 멈추지 않는다. (라)·(마)는 끝에서 「고친 위치가 있다」 전제를 본다.
 * `typePageUxKey` 출력은 머리에서 견주지 않는다. 호출을 감싸 기대값과 다른 값이 단언에서 실패하게 한다.
 */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, R0, SECTIONS, loadAxes, loadNarrate } from "./support/heads";
import { overlapGroups, overlapStats, positionLabel, type PageLists, type Position } from "./support/overlap";
import { enableBaseRenderEnv } from "./support/regression-after";
import { falsePassCases } from "./support/tc001-overlap-copies";
import { renderTypePage, uxKeyElements } from "./support/tc001-004-type-page-render";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

beforeAll(() => {
  // 영어 판 렌더에 필요한 환경. 끝에서 되돌린다(`ENABLED_LOCALES`·`GLOBAL_LAUNCH` 는 시험 안 가짜 값일 뿐 job 환경에 넣지 않는다).
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Locale = (typeof LOCALES)[number];
type Section = (typeof SECTIONS)[number];
type NowLists = Record<Locale, Record<string, Record<Section, readonly string[]>>>;

const ID = "TC-epic-20261116-i3-001";
const sentencePath = (locale: string, position: Position) => `typePageSentences.${locale}.${position.typeKey}.${position.section}.${position.index}`;

let beforePromise: Promise<{ lists: PageLists; base: Awaited<ReturnType<typeof readBase>> }> | undefined;
async function readBase() {
  const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
  return readSubtypeRegressionBase();
}
function loadBefore() {
  beforePromise ??= readBase().then((base) => ({ base, lists: base.typePageSentences as unknown as PageLists }));
  return beforePromise;
}

let nowPromise: Promise<NowLists> | undefined;
function loadNow(): Promise<NowLists> {
  nowPromise ??= (async () => {
    const { TYPE_KEYS } = await loadAxes();
    const { typePageSentences } = await loadNarrate();
    const now = { ko: {}, en: {} } as NowLists;
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        now[locale][typeKey] = {
          personality: typePageSentences(typeKey, "personality", locale),
          wealth: typePageSentences(typeKey, "wealth", locale),
        };
      }
    }
    return now;
  })();
  return nowPromise;
}

/** `typePageUxKey` 를 부른다. 함수가 없거나 던지면 기대값과 다른 문자열을 돌려 단언에서 실패하게 한다. */
async function uxKeyOf(element: string): Promise<string> {
  try {
    const module = (await import("@/server/type-pages/ux-key")) as Record<string, unknown>;
    if (typeof module.typePageUxKey !== "function") return "<typePageUxKey 없음>";
    return String((module.typePageUxKey as (name: string) => unknown)(element));
  } catch (error) {
    return `<typePageUxKey 호출 실패: ${error instanceof Error ? error.message : String(error)}>`;
  }
}

function describeOverlaps(groups: ReadonlyMap<string, readonly Position[]>, onlyLocale?: string): string[] {
  return [...groups]
    .filter(([groupKey]) => onlyLocale === undefined || groupKey.startsWith(`${onlyLocale}|`))
    .map(([groupKey, positions]) => `${groupKey} @ ${positions.map(positionLabel).join(", ")}`);
}

/**
 * 기준에 겹침이 있던 로캘마다 지금 문장 목록에서 달라진 위치가 1개 이상인지 본다.
 * 0이면 (라)·(마)·(바)는 바꾸기 전 문장을 훑어 늘 통과한다. 그래서 그 시험 끝에서 이 전제를 단언한다.
 */
async function expectRewritten(caseName: string): Promise<void> {
  const { lists } = await loadBefore();
  const { TYPE_KEYS } = await loadAxes();
  const now = await loadNow();
  const beforeGroups = await overlapGroups(lists);
  for (const locale of LOCALES) {
    const hadOverlap = [...beforeGroups.keys()].some((groupKey) => groupKey.startsWith(`${locale}|`));
    if (!hadOverlap) continue;
    let changed = 0;
    for (const typeKey of TYPE_KEYS) {
      for (const section of SECTIONS) {
        lists[locale]![typeKey]![section].forEach((text, index) => {
          if (now[locale][typeKey]![section][index] !== text) changed += 1;
        });
      }
    }
    expect(changed, `${caseName} ${locale}: 기준에 겹침이 있었는데 달라진 위치가 0이라 이 검사가 바꾸기 전 문장을 본다`).toBeGreaterThan(0);
  }
}

/**
 * 머리 단언. 본문 시험 묶음의 `beforeAll` 에서 돈다. 머리가 통과해야 본문 시험이 자기 단언까지 간다.
 * 머리를 TC-ID 를 단 별도 시험으로 두면 스텁 위에서 green 이라 red-first 판정이 그 TC 를 막는다.
 */
async function headChecks(): Promise<void> {
  {
    // 기준 파일이 로캘 둘·유형 32 키 전부의 성격·재물 문장을 비어 있지 않게 담는다.
    const { lists } = await loadBefore();
    const { TYPE_KEYS } = await loadAxes();
    const badCells: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          if ((lists[locale]?.[typeKey]?.[section]?.length ?? 0) === 0) badCells.push(`${locale}/${typeKey}/${section}`);
        }
      }
    }
    expect(Object.keys(lists).sort(), "머리: 기준 파일 로캘").toEqual([...LOCALES].sort());
    expect(TYPE_KEYS.length, "머리: 유형 키 수").toBe(32);
    expect(badCells, "머리: 기준 파일의 비었거나 없는 칸").toEqual([]);
  }
  {
    // 겹침 정규화가 구두점·공백·영어 대소문자 차이를 같은 문장으로 본다.
    const { normalizeSentenceForOverlap } = await loadNarrate();
    expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리: 한국어 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
    expect(normalizeSentenceForOverlap(" Money comes. ", "en"), "머리: 영어 정규화").toBe(normalizeSentenceForOverlap("money comes", "en"));
  }
  {
    // 두 위치를 같은 새 문장으로 바꾼 사본(두 유형·두 절·한 절 안 두 자리)마다 overlapGroups 의 묶음이 1 늘어난다.
    const { lists } = await loadBefore();
    const baseSize = (await overlapGroups(lists)).size;
    for (const locale of LOCALES) {
      for (const { name, lists: copy } of await falsePassCases(lists, locale)) {
        expect(copy, `머리: ${name} 를 만들 수 없다(겹치지 않는 위치가 모자란다)`).not.toBeNull();
        expect((await overlapGroups(copy!)).size, `머리: ${name}`).toBe(baseSize + 1);
      }
    }
  }
  {
    // 기준 파일의 로캘별 겹침 묶음 수와 위치 수를 진단 줄로 싣는다(단언하지 않는다).
    const { lists } = await loadBefore();
    const stats = overlapStats(await overlapGroups(lists));
    const line = LOCALES.map((locale) => `${locale} 묶음 ${stats[locale]?.groups ?? 0} 위치 ${stats[locale]?.positions ?? 0}`).join(" / ");
    console.log(`${ID} before 겹침 진단: ${line}`);
  }
}

describe("유형 페이지 문장 겹침", () => {
  beforeAll(headChecks);

  it(`${ID} 유형 페이지마다 성격·재물 Key 요소가 1개씩이고 그 안 글이 typePageSentences 의 해당 절 문장과 같다`, async () => {
    const { TYPE_KEYS } = await loadAxes();
    const { normalizeSentenceForOverlap } = await loadNarrate();
    const now = await loadNow();
    const keys: Record<Section, string> = { personality: await uxKeyOf("personality_section"), wealth: await uxKeyOf("wealth_section") };
    const problems: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        const page = await renderTypePage(locale, typeKey);
        for (const section of SECTIONS) {
          const where = `${locale}/${typeKey}/${section}`;
          if (page.html === null) {
            problems.push(`${where}: 페이지를 렌더하지 못했다(${page.error})`);
            continue;
          }
          const found = uxKeyElements(page.html).filter((element) => element.key === keys[section]);
          if (found.length !== 1) {
            problems.push(`${where}: Key ${JSON.stringify(keys[section])} 요소 ${found.length}개`);
            continue;
          }
          const squash = (text: string) => normalizeSentenceForOverlap(text, locale).replace(/\s+/g, "");
          if (squash(found[0]!.text) !== squash(now[locale][typeKey]![section].join(" "))) problems.push(`${where}: 요소 글이 문장 목록과 다르다`);
        }
      }
    }
    expect(problems, `(요소) 어긋난 곳 ${problems.length}건`).toEqual([]);
  });

  it(`${ID} (가) 로캘 둘 모두 정규화한 문장이 같은 위치쌍이 0이다`, async () => {
    const now = await loadNow();
    const groups = await overlapGroups(now as unknown as PageLists);
    const lines = describeOverlaps(groups);
    expect(lines, `겹침 묶음 ${lines.length}개(로캘|정규화 문장 @ 위치들). 앞 다섯: ${lines.slice(0, 5).join(" || ")}`).toEqual([]);
  });

  it(`${ID} (나) typePageOverlaps() 가 빈 목록이다`, async () => {
    const { typePageOverlaps } = await loadNarrate();
    const overlaps = typePageOverlaps();
    expect(overlaps.map((overlap) => JSON.stringify(overlap)).slice(0, 5), `typePageOverlaps() ${overlaps.length}건`).toEqual([]);
  });

  it(`${ID} (다) 기준에서 겹쳤던 묶음마다 첫 위치는 글까지 그대로이고 나머지 위치는 모두 달라졌으며 목록 길이가 같다`, async () => {
    const { lists } = await loadBefore();
    const { TYPE_KEYS } = await loadAxes();
    const now = await loadNow();
    const beforeGroups = await overlapGroups(lists);
    const problems: string[] = [];
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          const left = lists[locale]![typeKey]![section].length;
          const right = now[locale][typeKey]![section].length;
          if (left !== right) problems.push(`${locale} ${typeKey}/${section}: 목록 길이 기준 ${left} 지금 ${right}`);
        }
      }
    }
    const textAt = (source: PageLists | NowLists, locale: string, p: Position): string | undefined =>
      (source as Record<string, Record<string, Record<string, readonly string[]>>>)[locale]?.[p.typeKey]?.[p.section]?.[p.index];
    for (const [groupKey, positions] of beforeGroups) {
      const locale = groupKey.slice(0, groupKey.indexOf("|"));
      positions.forEach((position, order) => {
        const same = textAt(lists, locale, position) === textAt(now, locale, position);
        if (order === 0 && !same) problems.push(`${groupKey}: 첫 위치 ${sentencePath(locale, position)} 가 달라졌다`);
        if (order > 0 && same) problems.push(`${groupKey}: 나머지 위치 ${sentencePath(locale, position)} 가 그대로다`);
      });
    }
    expect(problems.slice(0, 8), `(다) 어긋난 곳 ${problems.length}건(앞 여덟)`).toEqual([]);
  });

  it(`${ID} (라) 나눌 수 없는 대유형 결과(ko·en)의 성격·재물 유형 문장이 같은 순번의 유형 페이지 문장과 같다`, async () => {
    const { subtypeKindFixtures } = await import("@/test-support/subtype-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { isTypeSentenceSource, typeSentenceIndexOf, WEALTH_SECTION_ID } = await import("@/server/result-view/subtypes");
    const { TYPE_KEYS, computeAxes, isDividedType } = await loadAxes();
    const { typePageSentences } = await loadNarrate();
    const fixtures = await subtypeKindFixtures();
    const undivided = fixtures.filter((fixture) => fixture.kind === "undivided");
    if (TYPE_KEYS.some((typeKey) => !isDividedType(typeKey))) {
      expect(undivided.length, "나눌 수 없는 대유형 픽스처 수(입력 id 목록: " + fixtures.map((fixture) => fixture.id).join(", ") + ")").toBeGreaterThan(0);
    }
    const problems: string[] = [];
    let compared = 0;
    for (const fixture of undivided) {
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
            if (!isTypeSentenceSource(sentence.source, section)) return;
            compared += 1;
            const at = typeSentenceIndexOf(sentence.source, section);
            const expected = at === null ? undefined : typePageSentences(typeKey, section, locale)[at];
            if (sentence.text !== expected) problems.push(`${fixture.id} ${locale} ${section}#${index}: "${sentence.text}" / 유형 페이지 "${expected}"`);
          });
        }
      }
    }
    console.log(`${ID} (라) 나눌 수 없는 대유형 픽스처 ${undivided.length}개 / 견준 유형 문장 ${compared}개`);
    if (undivided.length > 0) expect(compared, "견준 유형 문장 수").toBeGreaterThan(0);
    expect(problems.slice(0, 5), `(라) 어긋난 곳 ${problems.length}건 / 견준 문장 ${compared}`).toEqual([]);
    await expectRewritten("(라)");
  });

  it(`${ID} (마) 지금 유형 페이지 문장 전부와 세부형 문장 묶음의 정규화 문장 교집합이 0이다`, async () => {
    const { TYPE_KEYS, SUBTYPES_PER_TYPE } = await loadAxes();
    const { normalizeSentenceForOverlap, subtypeSentences } = await loadNarrate();
    const now = await loadNow();
    const problems: string[] = [];
    for (const locale of LOCALES) {
      const subtypeSet = new Set<string>();
      for (const typeKey of TYPE_KEYS) {
        for (let n = 1; n <= SUBTYPES_PER_TYPE; n += 1) {
          for (const section of SECTIONS) {
            for (const text of subtypeSentences(typeKey, n as 1 | 2, section, locale)) subtypeSet.add(normalizeSentenceForOverlap(text, locale));
          }
        }
      }
      expect(subtypeSet.size, `${locale} 세부형 문장 집합이 비었다`).toBeGreaterThan(0);
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          now[locale][typeKey]![section].forEach((text, index) => {
            if (subtypeSet.has(normalizeSentenceForOverlap(text, locale))) problems.push(`${locale} ${typeKey}/${section}/${index}: "${text}"`);
          });
        }
      }
    }
    expect(problems.slice(0, 5), `(마) 세부형 문장과 같은 유형 페이지 문장 ${problems.length}건(앞 다섯)`).toEqual([]);
    await expectRewritten("(마)");
  });

  it(`${ID} (바) 고친 한국어 문장이 문체·해요체 검사를 어기지 않고 고친 영어 문장에 단정 낱말이 없다`, async () => {
    const { lists } = await loadBefore();
    const { TYPE_KEYS } = await loadAxes();
    const now = await loadNow();
    const { findStyleViolations } = await import("@/server/results/style-rules");
    const { findFormalEndings } = await import("@/lib/copy/haeyo");
    const beforeGroups = await overlapGroups(lists);
    const changed: Record<Locale, { path: string; text: string }[]> = { ko: [], en: [] };
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const section of SECTIONS) {
          lists[locale]![typeKey]![section].forEach((text, index) => {
            const next = now[locale][typeKey]![section][index];
            if (next !== text) changed[locale].push({ path: sentencePath(locale, { typeKey, section, index }), text: next ?? "" });
          });
        }
      }
    }
    // 기준에 겹침이 있었다면 고친 위치가 있어야 한다. 0이면 아래 검사가 빈 목록을 훑어 늘 통과한다.
    for (const locale of LOCALES) {
      const hadOverlap = [...beforeGroups.keys()].some((groupKey) => groupKey.startsWith(`${locale}|`));
      if (hadOverlap) expect(changed[locale].length, `${locale}: 기준에 겹침이 있었는데 달라진 위치가 0이다`).toBeGreaterThan(0);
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
    expect(problems.slice(0, 5), `(바) 위반 ${problems.length}건 / 달라진 위치 ko ${changed.ko.length} en ${changed.en.length}`).toEqual([]);
  });
});
