// @vitest-environment node
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { TYPE_KEYS, computeAxes, type TypeKey } from "@crossfate/axes";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import type { TypePageFixes, TypePageSection } from "../../../../packages/narrate/src/subtypes/type-page-fixes";
import type { SentenceSource } from "../../server/result-view/result-reading-source";
import { isTypeSentenceSource } from "../../server/result-view/subtypes";
import {
  PINNED_NODE_VERSION,
  acceptanceTestSha256,
  buildSubtypeRegression,
  changedAcceptanceTests,
  diffDividedSections,
  diffOutsideSubtype,
  diffTypePageFixes,
  diffTypePageMeta,
  diffTypePageUxKeys,
  diffUndivided,
  diffUnchangedReactions,
  typePageBodyOutsideSections,
  TYPE_PAGE_SECTIONS,
  type RegressionRenderer,
  type SubtypeRegressionBase,
  type TypePageMetaEntry,
} from "../subtype-regression";
import { subtypeKindFixtures, type SubtypeKindFixture } from "../subtype-sample";

// 기준 값을 만들려고 픽스처 결과 읽기를 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다. 기준 값도 이 표로 새로 만든다.
vi.mock("../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../packages/axes/src/subtypes.generated")>());
});

type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const ZERO_HASH = "0".repeat(64);
const NO_FIXES: TypePageFixes = { ko: {}, en: {} };

// 그리는 쪽은 고정 값을 낸다. 기준 값의 나머지(문장·반응 항목·유형 페이지 문장)는 실제 코드가 만든다.
const renderer: RegressionRenderer = {
  personalShareImageSha256: () => Promise.resolve(ZERO_HASH),
  compat: () => Promise.resolve({ bodyText: "궁합 본문", shareImageSha256: ZERO_HASH }),
  typePageText: (typeKey, locale) => Promise.resolve(locale === "ko" ? `${typeKey} 본문` : null),
};

let base: SubtypeRegressionBase;
let fixtures: readonly SubtypeKindFixture[];

beforeAll(async () => {
  base = await buildSubtypeRegression(renderer, "test-sha");
  fixtures = await subtypeKindFixtures();
});

const clone = () => structuredClone(base) as Mutable<SubtypeRegressionBase>;

/** 기준 값 사본에서 `id` 개인 칸(ko)의 한 칸 글을 바꾼다. */
function withChanged(id: string, field: "subtypeSections" | "reactionItems"): SubtypeRegressionBase {
  const copy = clone();
  const entry = copy.personal[id]!.ko!;
  const target = field === "subtypeSections" ? entry.subtypeSections.personality[0]! : entry.reactionItems[0]!;
  target.text = `${target.text} 바뀜`;
  return copy;
}

function fixtureOf(predicate: (fixture: SubtypeKindFixture) => boolean): SubtypeKindFixture {
  const found = fixtures.find(predicate);
  if (found === undefined) throw new Error("조건에 맞는 갈래 픽스처가 없다");
  return found;
}

const undivided = () => fixtureOf((fixture) => !isDividedType(computeAxes(fixture.input).typeKey));
const ofKind = (kind: SubtypeKindFixture["kind"]) => () => fixtureOf((fixture) => fixture.kind === kind);

/** 나눌 수 없는 대유형 픽스처 하나와 그 유형 키다. */
function undividedFixture(): { id: string; typeKey: TypeKey } {
  const fixture = undivided();
  return { id: fixture.id, typeKey: computeAxes(fixture.input).typeKey };
}

/** 그 위치에 새 글이 있는 기록이다(ko). */
function fixesAt(typeKey: TypeKey, section: "personality" | "wealth", index: number, text: string): TypePageFixes {
  return { ko: { [typeKey]: { [section]: { [index]: text } } }, en: {} };
}

describe("diffUndivided", () => {
  it("기준 값을 그대로 견주면 빈 목록이다", () => {
    expect(diffUndivided(base, structuredClone(base))).toEqual([]);
  });

  it("나눌 수 없는 대유형 픽스처의 성격 문장 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([`personal.${id}.ko.subtypeSections`]);
  });

  describe("유형 단위 성격 문장 하나가 새 글로 바뀔 때", () => {
    /** 그 문장의 위치에 새 글이 있는 기록과, 그 문장 글만 `text` 로 바꾼 `after` 다. */
    function setup(text: string) {
      const { id, typeKey } = undividedFixture();
      const sentences = base.personal[id]!.ko!.subtypeSections.personality;
      const index = sentences.findIndex((item) => isTypeSentenceSource(item.source, "personality"));
      if (index === -1) throw new Error("나눌 수 없는 대유형 픽스처에 유형 단위 성격 문장이 없다");
      const after = clone();
      after.personal[id]!.ko!.subtypeSections.personality[index]!.text = text;
      return { id, after, fixes: fixesAt(typeKey, "personality", sentences[index]!.source.slot, "새로 쓴 성격 문장") };
    }

    it("글이 그 위치의 새 글과 같으면 빈 목록이다", () => {
      const { after, fixes } = setup("새로 쓴 성격 문장");

      expect(diffUndivided(base, after, fixes)).toEqual([]);
    });

    it("글이 그 위치의 새 글과 다르면 그 칸의 경로를 낸다", () => {
      const { id, after, fixes } = setup("기록에 없는 글");

      expect(diffUndivided(base, after, fixes)).toEqual([`personal.${id}.ko.subtypeSections`]);
    });

    it("새 문장 기록이 비어 있으면 같은 변경에서 그 칸의 경로를 낸다", () => {
      const { id, after } = setup("새로 쓴 성격 문장");

      expect(diffUndivided(base, after, NO_FIXES)).toEqual([`personal.${id}.ko.subtypeSections`]);
    });
  });

  it("나눌 수 없는 대유형 픽스처의 반응 항목 한 칸을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "reactionItems"))).toEqual([]);
  });

  it("나눌 수 있는 대유형 픽스처의 성격 문장을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = ofKind("subtype-trait")();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([]);
  });
});

describe("diffUndivided 대응표 구획(애정·직업·흐름)", () => {
  const FOLLOWED = [
    ["domain_c", "love"],
    ["domain_d", "career"],
    ["domain_e", "flow"],
  ] as const;

  /** 나눌 수 없는 대유형 픽스처의 애정·직업·흐름 구획 가운데 `pick` 이 고른 문장이 있는 첫 구획과 그 문장 자리다. */
  function findSentence(pick: (source: SentenceSource, section: TypePageSection) => boolean) {
    const { id, typeKey } = undividedFixture();
    for (const [sectionId, section] of FOLLOWED) {
      const list = base.personal[id]!.ko!.otherSections[sectionId] ?? [];
      const index = list.findIndex((item) => pick(item.source, section));
      if (index !== -1) return { id, typeKey, sectionId, section, index, slot: list[index]!.source.slot };
    }
    throw new Error("나눌 수 없는 대유형 픽스처의 애정·직업·흐름 구획에 고른 문장이 없다");
  }

  function changedOther(id: string, sectionId: string, index: number, text: string): SubtypeRegressionBase {
    const copy = clone();
    copy.personal[id]!.ko!.otherSections[sectionId]![index]!.text = text;
    return copy;
  }

  it("유형 단위 문장이 그 위치의 새 글로 바뀌면 빈 목록이다", () => {
    const { id, typeKey, sectionId, section, index, slot } = findSentence((source, section) => isTypeSentenceSource(source, section));
    const fixes: TypePageFixes = { ko: { [typeKey]: { [section]: { [slot]: "새로 쓴 영역 문장" } } }, en: {} };

    expect(diffUndivided(base, changedOther(id, sectionId, index, "새로 쓴 영역 문장"), fixes)).toEqual([]);
  });

  it("새 문장 기록이 비어 있으면 같은 변경에서 그 구획의 경로를 낸다", () => {
    const { id, sectionId, index } = findSentence((source, section) => isTypeSentenceSource(source, section));

    expect(diffUndivided(base, changedOther(id, sectionId, index, "새로 쓴 영역 문장"), NO_FIXES)).toEqual([
      `personal.${id}.ko.otherSections.${sectionId}`,
    ]);
  });

  it("유형 단위 문장이 아닌 문장이 바뀌면 그 자리에 새 글 기록이 있어도 경로를 낸다", () => {
    const { id, typeKey, sectionId, section, index, slot } = findSentence(
      (source, section) => !isTypeSentenceSource(source, section),
    );
    const fixes: TypePageFixes = { ko: { [typeKey]: { [section]: { [slot]: "새로 쓴 영역 문장" } } }, en: {} };

    expect(diffUndivided(base, changedOther(id, sectionId, index, "새로 쓴 영역 문장"), fixes)).toEqual([
      `personal.${id}.ko.otherSections.${sectionId}`,
    ]);
  });

  it("diffOutsideSubtype 은 나눌 수 없는 대유형의 대응표 구획 변경을 diffUndivided 에 넘기고 다른 구획 변경은 그대로 잡는다", () => {
    const { id, sectionId, index } = findSentence((source, section) => isTypeSentenceSource(source, section));

    expect(diffOutsideSubtype(base, changedOther(id, sectionId, index, "새로 쓴 영역 문장"))).toEqual([]);

    const otherSection = clone();
    otherSection.personal[id]!.ko!.otherSections.year_fortune![0]!.text = "바뀐 올해 문장";
    expect(diffOutsideSubtype(base, otherSection)).toEqual([`personal.${id}.ko.otherSections`]);
  });

  it("나눌 수 있는 대유형 픽스처의 애정 구획 변경은 diffOutsideSubtype 이 그대로 잡는다", () => {
    const { id } = ofKind("subtype-trait")();
    const copy = clone();
    copy.personal[id]!.ko!.otherSections.domain_c![0]!.text = "바뀐 애정 문장";

    expect(diffOutsideSubtype(base, copy)).toEqual([`personal.${id}.ko.otherSections`]);
    expect(diffUndivided(base, copy)).toEqual([]);
  });
});

describe("diffUnchangedReactions", () => {
  it("나눌 수 없는 대유형 픽스처의 항목 순서를 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    copy.personal[id]!.ko!.reactionItems.reverse();

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  it("나눌 수 없는 대유형 픽스처의 항목 하나를 지운 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    copy.personal[id]!.ko!.reactionItems.pop();

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  describe("첫 항목이 유형 단위 성격 문장(영역 A 문장 3번째 자리)일 때", () => {
    // 표본의 나눌 수 없는 대유형 픽스처에는 그 항목이 없을 수 있어 첫 항목의 키를 손으로 바꿔 둔다.
    const KEY = "domain:A_positive:3";

    /** 첫 항목의 키를 `KEY` 로 두고 `text` 로 글을 바꾼 `after` 와 그 위치에 새 글 `새로 쓴 성격 문장` 이 있는 기록이다. */
    function setup(text: string) {
      const { id, typeKey } = undividedFixture();
      const before = clone();
      before.personal[id]!.ko!.reactionItems[0]!.itemKey = KEY;
      const after = structuredClone(before) as Mutable<SubtypeRegressionBase>;
      after.personal[id]!.ko!.reactionItems[0]!.text = text;
      return { id, before, after, fixes: fixesAt(typeKey, "personality", 3, "새로 쓴 성격 문장") };
    }

    it("글이 그 위치의 새 글로 바뀌면 빈 목록이다", () => {
      const { before, after, fixes } = setup("새로 쓴 성격 문장");

      expect(diffUnchangedReactions(before, after, fixtures, fixes)).toEqual([]);
    });

    it("글이 그 위치의 새 글과 다르면 그 칸의 경로를 낸다", () => {
      const { id, before, after, fixes } = setup("기록에 없는 글");

      expect(diffUnchangedReactions(before, after, fixtures, fixes)).toEqual([`personal.${id}.ko.reactionItems`]);
    });
  });

  it("나눌 수 없는 대유형 픽스처의 시기 항목 글을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    const items = copy.personal[id]!.ko!.reactionItems;
    items[items.length - 1]!.text = "바꾼 시기 글";

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  it("나눌 수 있는 대유형 픽스처는 axis-only 든 subtype-trait 든 반응 항목을 바꿔도 보지 않아 빈 목록이다", () => {
    for (const kind of ["axis-only", "subtype-trait"] as const) {
      const { id } = ofKind(kind)();

      expect(diffUnchangedReactions(base, withChanged(id, "reactionItems"), fixtures), kind).toEqual([]);
    }
  });
});

describe("diffDividedSections", () => {
  it("나눌 수 있는 대유형 픽스처의 성격 문장 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    for (const kind of ["axis-only", "subtype-trait"] as const) {
      const { id } = ofKind(kind)();

      expect(diffDividedSections(base, withChanged(id, "subtypeSections"), fixtures), kind).toEqual([
        `personal.${id}.ko.subtypeSections`,
      ]);
    }
  });

  it("나눌 수 없는 대유형 픽스처의 성격 문장을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = undivided();

    expect(diffDividedSections(base, withChanged(id, "subtypeSections"), fixtures)).toEqual([]);
  });
});

describe("diffTypePageFixes", () => {
  const [first, second] = [TYPE_KEYS[0]!, TYPE_KEYS[1]!];

  it("기준 값을 그대로 견주면 빈 목록이다", () => {
    expect(diffTypePageFixes(base, structuredClone(base), NO_FIXES)).toEqual([]);
  });

  it("새 문장 기록이 비어 있으면 문장 한 칸만 달라도 그 위치의 경로를 낸다", () => {
    const copy = clone();
    copy.typePageSentences.ko[first]!.wealth[2] = "바뀐 재물 문장";

    expect(diffTypePageFixes(base, copy, NO_FIXES)).toEqual([`typePageSentences.ko.${first}.wealth.2`]);
  });

  /** 유형 둘의 성격 0번이 같은 문장이고 둘째 유형의 성격 1번은 유일한 문장인 `before`, 그리고 `second` 의 두 자리를 새 글로 바꾼 `after` 다. */
  function overlapPair() {
    const before = clone();
    before.typePageSentences.ko[first]!.personality[0] = "겹치는 문장";
    before.typePageSentences.ko[second]!.personality[0] = "겹치는 문장";
    before.typePageSentences.ko[second]!.personality[1] = "유일한 문장 가나다";
    const after = structuredClone(before) as Mutable<SubtypeRegressionBase>;
    after.typePageSentences.ko[second]!.personality[0] = "새 문장 하나";
    after.typePageSentences.ko[second]!.personality[1] = "새 문장 둘";
    return { before, after };
  }

  it("겹치던 문장이 새 문장 위치에서 바뀌면 빈 목록이다", () => {
    const { before, after } = overlapPair();
    after.typePageSentences.ko[second]!.personality[1] = "유일한 문장 가나다";
    const fixes: TypePageFixes = { ko: { [second]: { personality: { 0: "새 문장 하나" } } }, en: {} };

    expect(diffTypePageFixes(before, after, fixes)).toEqual([]);
  });

  it("새 문장 위치여도 겹치지 않던 문장이 바뀌면 그 위치의 경로를 낸다", () => {
    const { before, after } = overlapPair();
    after.typePageSentences.ko[second]!.personality[0] = "겹치는 문장";
    const fixes: TypePageFixes = { ko: { [second]: { personality: { 1: "새 문장 둘" } } }, en: {} };

    expect(diffTypePageFixes(before, after, fixes)).toEqual([`typePageSentences.ko.${second}.personality.1`]);
  });

  it("절 목록의 길이가 다르면 자리 없이 그 절의 경로를 낸다", () => {
    const copy = clone();
    copy.typePageSentences.en[first]!.personality.pop();

    expect(diffTypePageFixes(base, copy, NO_FIXES)).toEqual([`typePageSentences.en.${first}.personality`]);
  });

  it("diffTypePageFixes 다섯 절: 애정 절 한 칸을 바꾼 사본이 빈 목록이 아니다", () => {
    const copy = clone();
    copy.typePageSentences.ko[first]!.love[2] = "바뀐 애정 문장";

    expect(diffTypePageFixes(base, copy, NO_FIXES)).toEqual([`typePageSentences.ko.${first}.love.2`]);
  });

  it("직업·흐름 절 겹치던 fixes 위치는 통과한다", () => {
    const before = clone();
    before.typePageSentences.ko[first]!.career[0] = "겹치는 직업 문장";
    before.typePageSentences.ko[second]!.career[0] = "겹치는 직업 문장";
    before.typePageSentences.ko[first]!.flow[1] = "겹치는 흐름 문장";
    before.typePageSentences.ko[second]!.flow[1] = "겹치는 흐름 문장";
    const after = structuredClone(before) as Mutable<SubtypeRegressionBase>;
    after.typePageSentences.ko[second]!.career[0] = "새 직업 문장";
    after.typePageSentences.ko[second]!.flow[1] = "새 흐름 문장";
    const fixes = { ko: { [second]: { career: { 0: "새 직업 문장" }, flow: { 1: "새 흐름 문장" } } }, en: {} } as unknown as TypePageFixes;

    expect(diffTypePageFixes(before, after, fixes)).toEqual([]);
  });

  it("흐름 절 길이가 다르면 절 경로를 낸다", () => {
    const copy = clone();
    copy.typePageSentences.ko[second]!.flow.push("덧붙은 문장");

    expect(diffTypePageFixes(base, copy, NO_FIXES)).toEqual([`typePageSentences.ko.${second}.flow`]);
  });
});

describe("diffTypePageUxKeys", () => {
  const [first, second] = [TYPE_KEYS[0]!, TYPE_KEYS[1]!];

  /** 로캘 둘의 유형 둘에 Key 목록이 있는 사본이다. */
  function withKeys(): Mutable<SubtypeRegressionBase> {
    const copy = clone();
    for (const locale of ["ko", "en"] as const) {
      copy.typePageUxKeys[locale][first] = ["ux.a", "ux.b", "ux.a"];
      copy.typePageUxKeys[locale][second] = ["ux.a", "ux.c"];
    }
    return copy;
  }

  it("diffTypePageUxKeys: 한 칸 바꾼 사본은 경로를 내고 같은 사본은 빈 목록이다", () => {
    const after = withKeys();
    after.typePageUxKeys.en[second]![1] = "ux.d";

    expect(diffTypePageUxKeys(withKeys(), withKeys())).toEqual([]);
    expect(diffTypePageUxKeys(withKeys(), after)).toEqual([`typePageUxKeys.en.${second}`]);
  });

  it("순서나 중복이 달라도 그 유형의 경로를 낸다", () => {
    const after = withKeys();
    after.typePageUxKeys.ko[first]!.pop();

    expect(diffTypePageUxKeys(withKeys(), after)).toEqual([`typePageUxKeys.ko.${first}`]);
  });
});

describe("diffTypePageMeta", () => {
  const [first, second] = [TYPE_KEYS[0]!, TYPE_KEYS[1]!];
  const entry = (typeKey: string, locale: string): TypePageMetaEntry => ({
    path: `/${locale}/type/${typeKey}`,
    title: `${typeKey} 제목`,
    description: `${typeKey} 설명`,
  });

  /** 로캘 둘의 유형 둘에 메타가 있는 사본이다. */
  function withMeta(): Mutable<SubtypeRegressionBase> {
    const copy = clone();
    for (const locale of ["ko", "en"] as const) {
      for (const typeKey of [first, second]) copy.typePageMeta[locale][typeKey] = entry(typeKey, locale);
    }
    return copy;
  }

  it("같은 사본을 견주면 빈 목록이다", () => {
    expect(diffTypePageMeta(withMeta(), withMeta())).toEqual([]);
  });

  it.each(["path", "title", "description"] as const)("메타의 %s 한 칸만 바꾼 사본에서 그 칸의 경로를 낸다", (field) => {
    const after = withMeta();
    after.typePageMeta.en[second]![field] = "바뀐 값";

    expect(diffTypePageMeta(withMeta(), after)).toEqual([`typePageMeta.en.${second}.${field}`]);
  });

  it("한쪽에만 있는 유형은 칸 없이 그 유형의 경로를 낸다", () => {
    const after = withMeta();
    delete after.typePageMeta.ko[first];

    expect(diffTypePageMeta(withMeta(), after)).toEqual([`typePageMeta.ko.${first}`]);
    expect(diffTypePageMeta(after, withMeta())).toEqual([`typePageMeta.ko.${first}`]);
  });

  it("로캘 순서 다음 유형 순서로 경로를 낸다", () => {
    const after = withMeta();
    after.typePageMeta.en[first]!.title = "바뀜";
    after.typePageMeta.ko[second]!.title = "바뀜";

    expect(diffTypePageMeta(withMeta(), after)).toEqual([
      `typePageMeta.ko.${second}.title`,
      `typePageMeta.en.${first}.title`,
    ]);
  });
});

describe("typePageBodyOutsideSections", () => {
  it("긴 문장부터 지우고 공백을 하나로 줄여 두 절 문장을 뺀 나머지를 낸다", () => {
    const sentences = {
      personality: ["짧은 문장", "짧은 문장에 이어지는 긴 문장"],
      love: [],
      career: [],
      wealth: ["돈 문장"],
      flow: [],
    };
    const body = "머리 짧은 문장에 이어지는 긴 문장 가운데 짧은 문장 돈 문장 꼬리";

    expect(typePageBodyOutsideSections("ko", TYPE_KEYS[0]!, body, sentences)).toBe("머리 가운데 꼬리");
  });

  it("typePageBodyOutsideSections 가 다섯 절 문장을 모두 지운다", () => {
    const sentences = {
      personality: ["성격 문장"],
      love: ["애정 문장"],
      career: ["직업 문장"],
      wealth: ["재물 문장"],
      flow: ["흐름 문장"],
    };
    const body = "머리 성격 문장 애정 문장 직업 문장 재물 문장 흐름 문장 꼬리";

    expect(typePageBodyOutsideSections("ko", TYPE_KEYS[0]!, body, sentences)).toBe("머리 꼬리");
  });
});

describe("diffOutsideSubtype 의 유형 페이지 본문", () => {
  const typeKey = TYPE_KEYS[0]!;

  /** 두 절 문장 사이사이에 머리·꼬리를 붙인 본문과 그 문장 목록을 `typeKey` 의 ko 칸에 넣은 사본이다. */
  function withPage(personalityTwo: string, tail: string): SubtypeRegressionBase {
    const copy = clone();
    const sentences = { personality: ["성격 하나", personalityTwo], love: [], career: [], wealth: ["재물 하나"], flow: [] };
    copy.typePageSentences.ko[typeKey] = sentences;
    copy.typePages[typeKey]!.ko = `머리 ${sentences.personality.join(" ")} 가운데 ${sentences.wealth.join(" ")} ${tail}`;
    return copy;
  }

  it("두 절 문장이 바뀌어도 나머지 본문이 같으면 빈 목록이다", () => {
    expect(diffOutsideSubtype(withPage("성격 둘", "꼬리"), withPage("새로 쓴 성격 둘", "꼬리"))).toEqual([]);
  });

  it("두 절 문장 밖 본문이 바뀌면 그 유형 페이지의 경로를 낸다", () => {
    expect(diffOutsideSubtype(withPage("성격 둘", "꼬리"), withPage("성격 둘", "바뀐 꼬리"))).toEqual([
      `typePages.${typeKey}.ko`,
    ]);
  });
});

describe("changedAcceptanceTests", () => {
  const original = { "test/acceptance/a.test.ts": "1", "test/acceptance/b.test.ts": "2" };

  it.each([
    ["해시가 바뀐 경로", { ...original, "test/acceptance/b.test.ts": "9" }, ["test/acceptance/b.test.ts"]],
    ["지워진 경로", { "test/acceptance/a.test.ts": "1" }, ["test/acceptance/b.test.ts"]],
    ["새로 생긴 경로", { ...original, "test/acceptance/c.test.ts": "3" }, ["test/acceptance/c.test.ts"]],
  ])("%s 하나만 낸다", (_name, current, expected) => {
    expect(changedAcceptanceTests(original, current)).toEqual(expected);
  });

  it("같으면 빈 목록이고 여럿이면 경로 순서로 낸다", () => {
    expect(changedAcceptanceTests(original, { ...original })).toEqual([]);
    expect(changedAcceptanceTests({ z: "1", a: "1" }, { z: "2", a: "2" })).toEqual(["a", "z"]);
  });
});

describe("인수 시험 해시 범위", () => {
  const sha = (text: string) => createHash("sha256").update(text).digest("hex");
  const root = mkdtempSync(join(tmpdir(), "subtype-regression-"));
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it("두 인수 시험 뿌리의 시험 파일만 원본 바이트 해시로 담고 이 에픽 경로와 시험이 아닌 파일은 뺀다", () => {
    const files: Record<string, string> = {
      "test/acceptance/epic-a/one.test.ts": "하나",
      "test/acceptance/epic-a/two.test.tsx": "둘",
      "test/acceptance/epic-a/support/helper.ts": "도움",
      "integration_test/acceptance/epic-b/three.test.ts": "셋",
      "integration_test/acceptance/epic-20261116-i3/four.test.ts": "이 에픽",
      "integration_test/acceptance/epic-20261116-i2/six.test.ts": "앞 증분",
      "integration_test/acceptance/epic-20261116/five.test.ts": "앞 에픽",
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    }

    expect(acceptanceTestSha256(root)).toEqual({
      "integration_test/acceptance/epic-20261116-i2/six.test.ts": sha("앞 증분"),
      "integration_test/acceptance/epic-20261116/five.test.ts": sha("앞 에픽"),
      "integration_test/acceptance/epic-b/three.test.ts": sha("셋"),
      "test/acceptance/epic-a/one.test.ts": sha("하나"),
      "test/acceptance/epic-a/two.test.tsx": sha("둘"),
    });
  });
});

describe("기준 값에 새로 들어간 칸", () => {
  it("저장소 인수 시험을 경로 순서로 담고 이 에픽 경로는 없으며 해시가 실제 파일 바이트와 같다", () => {
    const paths = Object.keys(base.acceptanceTestSha256);
    const [first] = paths;

    expect(paths.length).toBeGreaterThan(0);
    expect(paths).toEqual([...paths].sort());
    expect(paths.filter((path) => path.includes("epic-20261116-i3"))).toEqual([]);
    expect(paths.some((path) => path.includes("epic-20261116-i2"))).toBe(true);
    expect(base.acceptanceTestSha256[first!]).toBe(createHash("sha256").update(readFileSync(join(REPO_ROOT, first!))).digest("hex"));
  });

  it("실행한 Node 판과 환경, 유형 32개 × 로캘 둘의 유형 페이지 문장 목록이 들어간다", () => {
    expect(base.nodeVersion).toBe(process.versions.node);
    expect(base.platform).toBe(process.platform);
    expect(base.arch).toBe(process.arch);
    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(base.typePageSentences[locale])).toEqual([...TYPE_KEYS]);
      for (const typeKey of TYPE_KEYS) {
        expect(base.typePageSentences[locale][typeKey].personality, `${locale} ${typeKey}`).toHaveLength(7);
        expect(base.typePageSentences[locale][typeKey].wealth, `${locale} ${typeKey}`).toHaveLength(7);
      }
    }
  });

  it("buildSubtypeRegression: typePageSentences 가 ko·en × 32 유형 × 다섯 절이다", () => {
    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(base.typePageSentences[locale])).toEqual([...TYPE_KEYS]);
      for (const typeKey of TYPE_KEYS) {
        expect(Object.keys(base.typePageSentences[locale][typeKey]), `${locale} ${typeKey}`).toEqual([...TYPE_PAGE_SECTIONS]);
        for (const section of TYPE_PAGE_SECTIONS) {
          expect(base.typePageSentences[locale][typeKey][section].length, `${locale} ${typeKey} ${section}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다", () => {
    expect(Object.keys(base.analyticsEventParams)).toEqual([
      "type_page_view",
      "calc_start",
      "result_view",
      "trait_feedback",
      "checkout_view",
      "purchase_button_click",
    ]);
    expect(base.analyticsEventParams.calc_start).toEqual([]);
    expect(base.analyticsEventParams.type_page_view).toEqual(["type_key"]);
    expect(base.analyticsEventParams.result_view).toEqual(["type_key", "type_changed"]);
  });

  it("개인·궁합 칸에 공유 그림 해시 칸이 없다", () => {
    const personal = Object.values(base.personal).flatMap((byLocale) => Object.values(byLocale));
    const compat = Object.values(base.compat).flatMap((byLocale) => Object.values(byLocale));

    expect(personal.length).toBeGreaterThan(0);
    expect(compat.length).toBeGreaterThan(0);
    for (const entry of [...personal, ...compat]) expect(entry).not.toHaveProperty("shareImageSha256");
    expect(compat[0]).toEqual({ bodyText: "궁합 본문" });
  });

  it("Key 메서드가 없는 렌더러는 typePageUxKeys 를 빈 칸으로 담는다", () => {
    expect(base.typePageUxKeys).toEqual({ ko: {}, en: {} });
  });

  it("Key 메서드가 있는 렌더러는 typePageUxKeys 에 로캘 둘 × 유형 32개의 목록을 담는다", async () => {
    const withKeys: RegressionRenderer = {
      ...renderer,
      typePageUxKeys: (typeKey, locale) => Promise.resolve([`ux.${locale}`, typeKey]),
    };

    const built = await buildSubtypeRegression(withKeys, "test-sha");

    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(built.typePageUxKeys[locale])).toEqual([...TYPE_KEYS]);
    }
    expect(built.typePageUxKeys.ko[TYPE_KEYS[0]!]).toEqual(["ux.ko", TYPE_KEYS[0]]);
  });

  it("메타 메서드가 없는 렌더러는 typePageMeta 를 빈 칸으로 담고 sourceCommit 은 baseCommit 과 같다", () => {
    expect(base.typePageMeta).toEqual({ ko: {}, en: {} });
    expect(base.sourceCommit).toBe(base.baseCommit);
    expect(base.sourceCommit).toBe("test-sha");
  });

  it("메타 메서드가 있는 렌더러는 로캘 둘 × 유형 32개의 메타를 담는다", async () => {
    const withMeta: RegressionRenderer = {
      ...renderer,
      typePageMeta: (typeKey, locale) =>
        Promise.resolve({ path: `/${locale}/type/${typeKey}`, title: `${locale} ${typeKey} 제목`, description: `${locale} 설명` }),
    };

    const built = await buildSubtypeRegression(withMeta, "test-sha");

    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(built.typePageMeta[locale])).toEqual([...TYPE_KEYS]);
      expect(built.typePageMeta[locale][TYPE_KEYS[0]!]).toEqual({
        path: `/${locale}/type/${TYPE_KEYS[0]}`,
        title: `${locale} ${TYPE_KEYS[0]} 제목`,
        description: `${locale} 설명`,
      });
    }
  });

  it("반응 항목마다 세부형 문장 항목은 세부형 코드를 그 밖은 null 을 variant 로 담는다", () => {
    const items = Object.values(base.personal).flatMap((byLocale) => Object.values(byLocale).flatMap((entry) => entry.reactionItems));
    const subtypeItems = items.filter((item) => item.itemKey.startsWith("subtype32:"));

    expect(subtypeItems.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.variant, item.itemKey).toBe(item.itemKey.startsWith("subtype32:") ? item.itemKey.split(":")[1] : null);
    }
  });
});

describe("고정 Node 판", () => {
  it("저장소 .nvmrc 의 판에서 앞 v 와 줄바꿈을 지운 값이다", () => {
    const raw = readFileSync(join(REPO_ROOT, ".nvmrc"), "utf8");

    expect(PINNED_NODE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(raw.replace(/^v/, "").trim()).toBe(PINNED_NODE_VERSION);
  });
});
