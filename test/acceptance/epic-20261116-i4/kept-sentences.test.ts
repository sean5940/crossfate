// @vitest-environment node
/**
 * TC-epic-20261116-i4-008(golden, `baseline: green`): 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 다섯 절 문장은 글까지 그대로이고
 * 겹침 묶음마다 첫 위치가 남으며 절마다 문장 목록 길이가 같다.
 *
 * 머리 단언은 TASK-0a 가 채운 기준 파일 값만 본다. 새 문장은 견주지 않는다.
 * 지금 판 문장은 `typePageSentences(typeKey, section, locale)` 로 직접 읽는다. `diffTypePageFixes` 는 문장 목록 칸만 읽으므로
 * 지금 판 사본은 기준 사본의 `typePageSentences` 칸만 바꿔 만든다(화면·공유 그림을 렌더하지 않는다).
 */

import { afterAll, describe, expect, it, vi } from "vitest";

import { LOCALES, SECTIONS, loadAxes, loadAxesSubtypes, loadNarrate, loadSubtypeSentences, loadTypePageFixes } from "./support/regression-heads";
import { overlapGroups, overlapPositionsBySection, overlapStats, positionLabel } from "./support/overlap";
import type { Position, Section } from "./support/overlap";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 900_000, hookTimeout: 900_000 });

afterAll(() => {
  vi.resetModules();
});

type MutableLists = Record<string, Record<string, Record<Section, string[]>>>;

describe("바꾸기 전과 같아야 하는 유형 페이지 문장", () => {
  it("TC-epic-20261116-i4-008 머리: 기준 모양과 정규화가 맞고 겹침 셈이 한 위치만 바꾼 사본의 묶음 수를 늘린다", async () => {
    const { readSubtypeRegressionBase, TYPE_PAGE_SECTIONS } = await import("@/test-support/subtype-regression");
    const { normalizeSentenceForOverlap } = await loadNarrate();
    const { TYPE_KEYS } = await loadAxes();
    const before = await readSubtypeRegressionBase();

    // 머리 (1): 절 목록이 화면 순서 다섯 절이고 기준이 로캘 둘·유형 32 키 전부와 칸마다 다섯 절을 담으며 절마다 문장 목록이 비어 있지 않다.
    expect([...TYPE_PAGE_SECTIONS], "머리 (1): TYPE_PAGE_SECTIONS").toEqual(["personality", "love", "career", "wealth", "flow"]);
    expect([...SECTIONS], "머리 (1): 시험이 쓰는 절 목록이 TYPE_PAGE_SECTIONS 와 같다").toEqual([...TYPE_PAGE_SECTIONS]);
    const badCells: string[] = [];
    for (const locale of LOCALES) {
      const keys = Object.keys(before.typePageSentences[locale] ?? {});
      if (keys.length !== TYPE_KEYS.length || TYPE_KEYS.some((typeKey) => !keys.includes(typeKey))) badCells.push(`${locale}: 유형 키 ${keys.length}개가 TYPE_KEYS 와 다르다`);
      for (const typeKey of TYPE_KEYS) {
        const sections = Object.keys(before.typePageSentences[locale]?.[typeKey] ?? {});
        if (sections.length !== SECTIONS.length || SECTIONS.some((section) => !sections.includes(section))) badCells.push(`${locale}/${typeKey}: 절 ${sections.length}개가 다섯 절과 다르다`);
        for (const section of SECTIONS) {
          const list = before.typePageSentences[locale]?.[typeKey]?.[section];
          if (list === undefined || list.length === 0) badCells.push(`${locale}/${typeKey}/${section}: 문장 목록이 없거나 비었다`);
        }
      }
    }
    expect(TYPE_KEYS.length, "머리 (1): TYPE_KEYS 길이").toBe(32);
    expect(badCells, "머리 (1): 기준 typePageSentences 에서 꼴이 어긋난 칸").toEqual([]);

    // 머리 (2): 정규화는 앞뒤 공백·문장부호 차이를 지운다. 영어도 같다.
    expect(normalizeSentenceForOverlap(" 돈이, 모여요. ", "ko"), "머리 (2): 한국어 정규화").toBe(normalizeSentenceForOverlap("돈이 모여요", "ko"));
    expect(normalizeSentenceForOverlap(" Money, comes in. ", "en"), "머리 (2): 영어 정규화").toBe(normalizeSentenceForOverlap("Money comes in", "en"));

    // 머리 (3): 거짓 통과 방지. 기준은 겹친 위치가 많아 위치 하나만 바꾸면 묶음 수가 늘지 않을 수 있다.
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
        ["다른 유형의 애정 절 문장을 같게 만든", { typeKey: first, section: "love", index: 0 }, { typeKey: second, section: "love", index: 0 }],
        ["한 장의 직업 절과 흐름 절 문장을 같게 만든", { typeKey: first, section: "career", index: 0 }, { typeKey: first, section: "flow", index: 0 }],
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

    // 머리 (4): 겹침 수는 단언하지 않는다. 기준의 로캘·절별 겹침 위치 수를 진단 줄로 싣는다.
    console.info(`TC-008 before 겹침 진단(실패하지 않음): 로캘별 ${JSON.stringify(overlapStats(groups))}, 로캘/절별 위치 ${JSON.stringify(overlapPositionsBySection(groups))}`);
  });

  it("TC-epic-20261116-i4-008 겹치지 않던 위치와 겹침 묶음의 첫 위치는 글까지 그대로이고 절마다 문장 목록 길이가 같다", async () => {
    const { readSubtypeRegressionBase, diffTypePageFixes } = await import("@/test-support/subtype-regression");
    const { typePageSentences } = await loadTypePageFixes();
    const { SUBTYPE_SENTENCES, normalizeSentenceForOverlap } = await loadSubtypeSentences();
    const { SUBTYPE_SPEC } = await loadAxesSubtypes();
    const { TYPE_KEYS } = await loadAxes();
    const before = await readSubtypeRegressionBase();

    // 겹침 묶음마다 첫 위치(TYPE_KEYS → 다섯 절 → 목록 자리 순, ADR-0053 2.1)를 가른다.
    const groups = await overlapGroups(before.typePageSentences);
    const role = new Map<string, "first" | "later">();
    for (const [key, positions] of groups) {
      const locale = key.slice(0, key.indexOf("|"));
      positions.forEach((position, order) => role.set(`${locale}|${positionLabel(position)}`, order === 0 ? "first" : "later"));
    }

    // 세부형 문장: 로캘·절·세부형 무관하게 모은 정규화 문장 집합이다.
    const subtypeTexts: Record<string, Set<string>> = { ko: new Set(), en: new Set() };
    for (const locale of LOCALES) {
      for (const typeKey of TYPE_KEYS) {
        for (const set of SUBTYPE_SENTENCES[locale][typeKey] ?? []) {
          for (const text of [...set.personality, ...set.wealth]) subtypeTexts[locale]!.add(normalizeSentenceForOverlap(text, locale));
        }
      }
    }
    const undividedTypes = new Set<string>(TYPE_KEYS.filter((typeKey) => SUBTYPE_SPEC[typeKey] === null));

    const nowLists: MutableLists = {};
    const lengthMismatch: string[] = [];
    const cellMismatch: string[] = [];
    const changedKept: string[] = [];
    const changedPositions: { locale: "ko" | "en"; position: Position; before: string; now: string | undefined }[] = [];
    const count = { compared: 0, unique: 0, first: 0, later: 0 };
    for (const locale of LOCALES) {
      nowLists[locale] = {};
      for (const typeKey of TYPE_KEYS) {
        nowLists[locale]![typeKey] = {} as Record<Section, string[]>;
        for (const section of SECTIONS) {
          const old = before.typePageSentences[locale][typeKey][section];
          const now = [...typePageSentences(typeKey, section, locale)];
          nowLists[locale]![typeKey]![section] = now;
          if (now.length !== old.length) lengthMismatch.push(`${locale}/${typeKey}/${section}: 기준 ${old.length}개 → 지금 ${now.length}개`);
          old.forEach((text, index) => {
            const position = { typeKey, section, index };
            const kind = role.get(`${locale}|${positionLabel(position)}`);
            count.compared += 1;
            if (kind === undefined) count.unique += 1;
            else count[kind] += 1;
            if (now[index] === text) return;
            changedPositions.push({ locale, position, before: text, now: now[index] });
            if (kind !== "later") changedKept.push(`${locale}/${positionLabel(position)}: ${JSON.stringify(text)} → ${JSON.stringify(now[index])}`);
          });
        }
      }
      const afterKeys = Object.keys(nowLists[locale]!);
      if (afterKeys.length !== TYPE_KEYS.length) cellMismatch.push(`${locale}: 지금 판 유형 키 ${afterKeys.length}개가 TYPE_KEYS 와 다르다`);
    }

    // 달라진 위치가 허용되는 두 종류인지 가른다: 겹침 묶음의 첫 위치가 아닌 위치, 또는 나눌 수 없는 대유형 문장 가운데 기준에서 세부형 문장과 같던 위치.
    const allowed = (locale: "ko" | "en", position: Position, text: string): boolean =>
      role.get(`${locale}|${positionLabel(position)}`) === "later" || (undividedTypes.has(position.typeKey) && subtypeTexts[locale]!.has(normalizeSentenceForOverlap(text, locale)));
    const notAllowedChanged = changedPositions.filter(({ locale, position, before: text }) => !allowed(locale, position, text));

    // `diffTypePageFixes` 가 낸 달라진 위치(경로 `typePageSentences.<로캘>.<유형 키>.<절>.<자리>`)도 같은 두 종류여야 한다. 길이가 다른 절은 자리가 없어 허용되지 않는다.
    const after = { ...before, typePageSentences: nowLists as unknown as typeof before.typePageSentences };
    const diffPaths = diffTypePageFixes(before, after);
    const diffNotAllowed = diffPaths.filter((path) => {
      const [, locale, typeKey, section, index] = path.split(".") as [string, "ko" | "en", string, Section, string | undefined];
      if (index === undefined) return true;
      const position = { typeKey, section, index: Number(index) };
      return !allowed(locale, position, before.typePageSentences[locale][typeKey]![section][position.index]!);
    });

    console.info(
      `TC-008 견준 위치 ${count.compared}곳(로캘 ${LOCALES.length}·유형 ${TYPE_KEYS.length}·절 ${SECTIONS.length}): 겹치지 않던 ${count.unique}곳·겹침 묶음 첫 위치 ${count.first}곳·겹침 묶음 나머지 ${count.later}곳, 지금 달라진 위치 ${changedPositions.length}곳, diffTypePageFixes 가 낸 경로 ${diffPaths.length}개`,
    );
    expect(count.compared, "견준 위치 수가 0 이 아니다").toBeGreaterThan(0);
    expect(cellMismatch, "로캘·유형 칸이 빠지거나 더해진 곳").toEqual([]);
    expect(lengthMismatch, "문장 목록 길이가 기준과 다른 로캘·유형·절").toEqual([]);
    expect(changedKept, "겹치지 않던 위치나 겹침 묶음의 첫 위치인데 글이 달라진 곳(로캘/유형/절/자리: 기준 글 → 지금 글)").toEqual([]);
    expect(
      notAllowedChanged.map(({ locale, position, before: text, now }) => `${locale}/${positionLabel(position)}: ${JSON.stringify(text)} → ${JSON.stringify(now)}`),
      "겹침 묶음의 첫 위치가 아니거나 나눌 수 없는 대유형의 세부형 문장 위치도 아닌데 달라진 곳",
    ).toEqual([]);
    expect(diffNotAllowed, "diffTypePageFixes 가 낸 달라진 위치 가운데 허용되는 두 종류 밖인 경로").toEqual([]);
  });
});
