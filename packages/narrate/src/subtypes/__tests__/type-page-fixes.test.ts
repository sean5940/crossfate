import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { normalizeSentenceForOverlap, sharedTypeSentences, type SubtypeSection } from "../subtype-sentences";
import {
  TYPE_PAGE_FIXES,
  typePageFixTargets,
  typePageOverlaps,
  typePageSentences,
  type TypePageFixes,
} from "../type-page-fixes";

const T = (index: number): TypeKey => TYPE_KEYS[index]!;

/** 유형·절·자리마다 고유한 문장을 주고 `overrides` 로 고른 자리만 같은 글로 바꾼다. 키는 `<유형 순번>:<절>:<자리>` 다. */
function handSentences(overrides: Record<string, string> = {}, length = 3) {
  return (typeKey: TypeKey, section: SubtypeSection): readonly string[] =>
    Array.from({ length }, (_, index) => overrides[`${TYPE_KEYS.indexOf(typeKey)}:${section}:${index}`] ?? `${typeKey}/${section}/${index}`);
}

describe("유형 페이지 고칠 위치", () => {
  it("겹치는 문장 묶음이 둘이면 묶음마다 훑기 순서 첫 위치만 두고 나머지를 훑기 순서로 낸다", () => {
    const sentencesOf = handSentences({
      "3:personality:1": "묶음 가",
      "0:personality:0": "묶음 가",
      "1:wealth:2": "묶음 가",
      "2:personality:0": "묶음 나",
      "0:wealth:1": "묶음 나",
    });

    expect(typePageFixTargets("ko", sentencesOf)).toEqual([
      { typeKey: T(1), section: "wealth", index: 2 },
      { typeKey: T(2), section: "personality", index: 0 },
      { typeKey: T(3), section: "personality", index: 1 },
    ]);
  });

  it("겹치는 문장이 없으면 빈 목록을 낸다", () => {
    expect(typePageFixTargets("ko", handSentences())).toEqual([]);
  });

  it("한 절 안에서 같은 문장이 둘이면 뒤 자리만 낸다", () => {
    const sentencesOf = handSentences({ "0:personality:0": "같은 문장", "0:personality:2": "같은 문장" });

    expect(typePageFixTargets("ko", sentencesOf)).toEqual([{ typeKey: T(0), section: "personality", index: 2 }]);
  });

  it("구두점과 공백만 다른 문장은 같은 묶음이고 영어는 대소문자도 같다", () => {
    const ko = handSentences({ "0:wealth:0": "돈은, 천천히 쌓여요!", "1:wealth:0": "돈은 천천히 쌓여요" });
    const en = handSentences({ "0:wealth:0": "Take it SLOW.", "1:wealth:0": "take it slow" });

    expect(typePageFixTargets("ko", ko)).toEqual([{ typeKey: T(1), section: "wealth", index: 0 }]);
    expect(typePageFixTargets("en", en)).toEqual([{ typeKey: T(1), section: "wealth", index: 0 }]);
  });

  it("영어 대소문자만 다른 문장은 한국어 로캘에서는 같은 묶음이 아니다", () => {
    const sentencesOf = handSentences({ "0:wealth:0": "Take it SLOW", "1:wealth:0": "take it slow" });

    expect(typePageFixTargets("ko", sentencesOf)).toEqual([]);
  });

  it("실제 공용 목록에서 두 번 부르면 로캘마다 같은 위치 목록이 나온다", () => {
    for (const locale of ["ko", "en"] as const) {
      expect(typePageFixTargets(locale)).toEqual(typePageFixTargets(locale));
    }
    expect(typePageFixTargets("ko").length + typePageFixTargets("en").length).toBeGreaterThan(0);
  });
});

describe("유형 페이지 문장 목록", () => {
  it("기록이 비어 있으면 공용 문장 목록과 같다", () => {
    const empty: TypePageFixes = { ko: {}, en: {} };

    for (const locale of ["ko", "en"] as const) {
      expect(typePageSentences(T(0), "personality", locale, empty)).toEqual(sharedTypeSentences(T(0), "personality", locale));
    }
  });

  it("영어 기록은 아직 비어 있어 영어 유형 페이지 문장은 공용 문장 목록과 같다", () => {
    expect(TYPE_PAGE_FIXES.en).toEqual({});
    for (const typeKey of TYPE_KEYS) {
      for (const section of ["personality", "wealth"] as const) {
        expect(typePageSentences(typeKey, section, "en")).toEqual(sharedTypeSentences(typeKey, section, "en"));
      }
    }
  });

  it("기록에 칸이 있으면 그 자리만 새 문장이고 길이와 나머지 자리는 그대로다", () => {
    const fixes: TypePageFixes = { ko: { [T(0)]: { personality: { 3: "새로 쓴 문장" } } }, en: {} };
    const shared = sharedTypeSentences(T(0), "personality", "ko");

    const sentences = typePageSentences(T(0), "personality", "ko", fixes);

    expect(sentences).toHaveLength(shared.length);
    expect(sentences[3]).toBe("새로 쓴 문장");
    expect(sentences.filter((_, index) => index !== 3)).toEqual(shared.filter((_, index) => index !== 3));
    expect(typePageSentences(T(0), "wealth", "ko", fixes)).toEqual(sharedTypeSentences(T(0), "wealth", "ko"));
    expect(typePageSentences(T(0), "personality", "en", fixes)).toEqual(sharedTypeSentences(T(0), "personality", "en"));
  });
});

describe("유형 페이지 겹침", () => {
  // 유형 1 의 성격 0 번과 유형 2 의 성격 0 번이 같다(page). 유형 3 재물 1 번은 새 문장이고 세부형 문장과 같다.
  // 유형 5 는 나눌 수 없는 대유형이라 새 문장이 아니어도 견준다. 유형 4 는 새 문장이 아닌 나눌 수 있는 대유형이라 견주지 않는다.
  const koOverrides = {
    "1:personality:0": "유형 페이지끼리 겹침",
    "2:personality:0": "유형 페이지끼리 겹침",
    "5:personality:0": "세부와 같은 글",
    "4:wealth:0": "다른 세부형 글",
  };
  const shared = (typeKey: TypeKey, section: SubtypeSection, locale: "ko" | "en") =>
    handSentences(locale === "ko" ? koOverrides : {})(typeKey, section);
  const fixes: TypePageFixes = { ko: { [T(3)]: { wealth: { 1: "고친 문장!" } } }, en: {} };
  const sentences = {
    ko: {
      [T(0)]: [
        { personality: [], wealth: ["세부와 같은, 글"] },
        { personality: ["a", "b", "c", "고친 문장", "다른 세부형 글"], wealth: [] },
      ],
    },
    en: {},
  } as const;
  const data = { shared, fixes, sentences, undividedTypes: [T(5)] };

  it("유형 페이지 문장 쌍 가운데 같은 것을 page 로 낸다", () => {
    const pages = typePageOverlaps(data).filter((overlap) => overlap.kind === "page");

    expect(pages).toEqual([
      {
        kind: "page",
        locale: "ko",
        a: { typeKey: T(1), section: "personality", index: 0 },
        b: { typeKey: T(2), section: "personality", index: 0 },
        text: "유형 페이지끼리 겹침",
      },
    ]);
  });

  it("새 문장과 나눌 수 없는 대유형의 문장이 세부형 문장과 같으면 subtype 으로 내고 그 밖의 유형은 견주지 않는다", () => {
    const subtypes = typePageOverlaps(data).filter((overlap) => overlap.kind === "subtype");

    expect(subtypes).toEqual([
      {
        kind: "subtype",
        locale: "ko",
        a: { typeKey: T(3), section: "wealth", index: 1 },
        b: { subtype: "t01-2", section: "personality", index: 3 },
        text: "고친 문장!",
      },
      {
        kind: "subtype",
        locale: "ko",
        a: { typeKey: T(5), section: "personality", index: 0 },
        b: { subtype: "t01-1", section: "wealth", index: 0 },
        text: "세부와 같은 글",
      },
    ]);
  });
});

describe("유형 페이지 한국어 문장 (ADR-0045 2.4)", () => {
  const cellsOf = (fixes: TypePageFixes["ko"]): string[] =>
    Object.entries(fixes).flatMap(([typeKey, sections]) =>
      Object.entries(sections ?? {}).flatMap(([section, lines]) => Object.keys(lines).map((index) => `${typeKey}/${section}/${index}`)),
    );

  it("type page fixes match overlaps (ko)", () => {
    const targets = typePageFixTargets("ko").map((t) => `${t.typeKey}/${t.section}/${t.index}`);

    expect(targets.length).toBeGreaterThan(0);
    expect(cellsOf(TYPE_PAGE_FIXES.ko).sort()).toEqual([...targets].sort());
    // 위치 수는 절마다 센다. 성격·재물운 모두 고친다.
    for (const section of ["personality", "wealth"] as const) {
      expect(typePageFixTargets("ko").filter((t) => t.section === section).length).toBeGreaterThan(0);
    }
  });

  it("type page sentences do not overlap (ko)", () => {
    expect(typePageOverlaps().filter((overlap) => overlap.locale === "ko")).toEqual([]);
  });

  it("고친 위치만 새 문장이고 길이와 나머지 자리는 공용 목록 그대로다", () => {
    for (const typeKey of TYPE_KEYS) {
      for (const section of ["personality", "wealth"] as const) {
        const shared = sharedTypeSentences(typeKey, section, "ko");
        const page = typePageSentences(typeKey, section, "ko");
        const fixed = TYPE_PAGE_FIXES.ko[typeKey]?.[section] ?? {};
        expect(page).toHaveLength(shared.length);
        page.forEach((text, index) => {
          if (fixed[index] === undefined) expect(text).toBe(shared[index]);
          else {
            expect(text).toBe(fixed[index]);
            expect(text).not.toBe(shared[index]);
          }
        });
      }
    }
  });

  it("겹치지 않던 문장은 고치지 않는다", () => {
    // 고친 문장의 원문(공용 문장)은 모두 정규화 뒤 앞선 위치와 같은 글이다.
    const seen = new Set<string>();
    for (const typeKey of TYPE_KEYS) {
      for (const section of ["personality", "wealth"] as const) {
        const fixed = TYPE_PAGE_FIXES.ko[typeKey]?.[section] ?? {};
        sharedTypeSentences(typeKey, section, "ko").forEach((text, index) => {
          const key = normalizeSentenceForOverlap(text, "ko");
          if (fixed[index] !== undefined) expect(seen.has(key)).toBe(true);
          else expect(seen.has(key)).toBe(false);
          seen.add(key);
        });
      }
    }
  });
});
