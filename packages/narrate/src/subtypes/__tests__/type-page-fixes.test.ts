import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { domainCopy } from "../../domainCopy";
import type { NarrateLocale } from "../../rich/locales";
import { sharedTypeSentences } from "../subtype-sentences";
import {
  TYPE_PAGE_FIXES,
  TYPE_PAGE_SECTIONS,
  applyTypePageSentences,
  typePageBaseSentences,
  typePageFixTargets,
  typePageOverlaps,
  typePageSentences,
  type TypePageFixes,
  type TypePageSection,
} from "../type-page-fixes";

const T = (index: number): TypeKey => TYPE_KEYS[index]!;

/** 유형·절·자리마다 고유한 문장을 주고 `overrides` 로 고른 자리만 같은 글로 바꾼다. 키는 `<유형 순번>:<절>:<자리>` 다. */
function handSentences(overrides: Record<string, string> = {}, length = 3) {
  return (typeKey: TypeKey, section: TypePageSection): readonly string[] =>
    Array.from({ length }, (_, index) => overrides[`${TYPE_KEYS.indexOf(typeKey)}:${section}:${index}`] ?? `${typeKey}/${section}/${index}`);
}

describe("유형 페이지 절 원천", () => {
  // 영역과 유형 키 칸은 ADR-0053 이 정한 표다. 구현의 표를 읽지 않고 손으로 다시 적었다.
  const DOMAIN_BY_SECTION = {
    love: { domain: "C", slot: 2, positive: "속전" },
    career: { domain: "D", slot: 3, positive: "확장" },
    flow: { domain: "E", slot: 4, positive: "만기" },
  } as const;

  it("TYPE_PAGE_SECTIONS 는 성격·애정·직업·재물·흐름 순서다", () => {
    expect(TYPE_PAGE_SECTIONS).toEqual(["personality", "love", "career", "wealth", "flow"]);
  });

  it("typePageBaseSentences: 성격·재물은 sharedTypeSentences 와 같고 애정·직업·흐름은 domainCopy 목록과 같다(ko·en × 32)", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const typeKey of TYPE_KEYS) {
        expect(typePageBaseSentences(typeKey, "personality", locale), `${locale} ${typeKey} personality`).toEqual(
          sharedTypeSentences(typeKey, "personality", locale),
        );
        expect(typePageBaseSentences(typeKey, "wealth", locale), `${locale} ${typeKey} wealth`).toEqual(
          sharedTypeSentences(typeKey, "wealth", locale),
        );
        for (const section of ["love", "career", "flow"] as const) {
          const { domain, slot, positive } = DOMAIN_BY_SECTION[section];
          const copy = domainCopy(domain, typeKey.split("-")[slot] === positive ? 1 : -1, locale);

          expect(typePageBaseSentences(typeKey, section, locale), `${locale} ${typeKey} ${section}`).toEqual([
            copy.headline,
            copy.copy,
            ...copy.points,
          ]);
        }
      }
    }
  });
});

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

  it("typePageFixTargets: 절 순서가 성격·애정·직업·재물·흐름이다", () => {
    const sections: TypePageSection[] = ["flow", "wealth", "career", "love", "personality"];
    const sentencesOf = handSentences(Object.fromEntries(sections.map((section) => [`0:${section}:0`, "다섯 절 같은 문장"])));

    expect(typePageFixTargets("ko", sentencesOf)).toEqual([
      { typeKey: T(0), section: "love", index: 0 },
      { typeKey: T(0), section: "career", index: 0 },
      { typeKey: T(0), section: "wealth", index: 0 },
      { typeKey: T(0), section: "flow", index: 0 },
    ]);
  });

  describe("(나) 나눌 수 없는 대유형 위치", () => {
    const sentencesOf = handSentences({
      "5:personality:0": "세부와 같은 글",
      "4:wealth:0": "다른 세부형 글",
      "5:flow:1": "흐름 절 세부와 같은 글",
    });
    const subtypeData = {
      sentences: {
        ko: {
          [T(0)]: [
            { personality: ["흐름 절, 세부와 같은 글"], wealth: ["세부와 같은! 글"] },
            { personality: [], wealth: ["다른 세부형 글"] },
          ],
        },
        en: {},
      },
      undividedTypes: [T(5)],
    } as const;

    it("typePageFixTargets: 나눌 수 없는 대유형 문장이 세부형 문장과 같으면 (나) 위치로 더한다", () => {
      expect(typePageFixTargets("ko", sentencesOf, subtypeData)).toEqual([
        { typeKey: T(5), section: "personality", index: 0 },
        { typeKey: T(5), section: "flow", index: 1 },
      ]);
    });

    it("typePageFixTargets: 나눌 수 있는 대유형 문장은 세부형 문장과 같아도 (나) 위치가 아니다", () => {
      const targets = typePageFixTargets("ko", sentencesOf, subtypeData);

      expect(targets.some((target) => target.typeKey === T(4))).toBe(false);
    });

    it("typePageFixTargets: (가) 위치에 이미 든 위치는 (나) 에서 다시 더하지 않는다", () => {
      const overlapping = handSentences({ "2:personality:0": "세부와 같은 글", "5:personality:0": "세부와 같은 글" });

      expect(typePageFixTargets("ko", overlapping, subtypeData)).toEqual([{ typeKey: T(5), section: "personality", index: 0 }]);
    });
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
      expect(typePageSentences(T(0), "personality", locale)).toEqual(sharedTypeSentences(T(0), "personality", locale));
    }
    // 첫 유형은 훑기 순서의 첫 위치라 새 문장 기록이 없어 기본 기록으로 읽어도 원천과 같다.
    expect(TYPE_PAGE_FIXES.ko[T(0)]?.personality).toBeUndefined();
    expect(TYPE_PAGE_FIXES.en[T(0)]?.personality).toBeUndefined();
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

describe("유형 페이지 다섯 절 문장 목록", () => {
  it("typePageSentences: 다섯 절 모두 기록이 비면 원천과 같다", () => {
    const empty: TypePageFixes = { ko: {}, en: {} };

    for (const locale of ["ko", "en"] as const) {
      for (const section of TYPE_PAGE_SECTIONS) {
        expect(typePageSentences(T(0), section, locale, empty), `${locale} ${section}`).toEqual(
          typePageBaseSentences(T(0), section, locale),
        );
      }
    }
  });

  it("typePageSentences: 애정·직업·흐름 절에 칸이 있으면 그 자리만 새 문장이고 길이와 나머지는 그대로다", () => {
    for (const section of ["love", "career", "flow"] as const) {
      const fixes: TypePageFixes = { ko: { [T(0)]: { [section]: { 2: "새로 쓴 문장" } } }, en: {} };
      const base = typePageBaseSentences(T(0), section, "ko");

      const sentences = typePageSentences(T(0), section, "ko", fixes);

      expect(sentences, section).toHaveLength(base.length);
      expect(sentences[2], section).toBe("새로 쓴 문장");
      expect(sentences.filter((_, index) => index !== 2), section).toEqual(base.filter((_, index) => index !== 2));
    }
  });
});

describe("넘긴 문장 목록에 새로 쓴 문장 덮어쓰기", () => {
  const given = ["첫 문장", "둘째 문장", "셋째 문장"];

  it("그 유형·절의 기록이 비어 있으면 넘긴 목록을 그대로 낸다", () => {
    const fixes: TypePageFixes = { ko: { [T(1)]: { wealth: { 0: "다른 절 문장" } } }, en: {} };

    expect(applyTypePageSentences(given, "ko", T(0), "personality", { ko: {}, en: {} })).toEqual(given);
    expect(applyTypePageSentences(given, "ko", T(1), "personality", fixes)).toEqual(given);
  });

  it("기록에 칸이 하나 있으면 넘긴 목록의 그 자리만 새 문장이고 길이는 같다", () => {
    const fixes: TypePageFixes = { ko: {}, en: { [T(0)]: { wealth: { 1: "new sentence" } } } };

    expect(applyTypePageSentences(given, "en", T(0), "wealth", fixes)).toEqual(["첫 문장", "new sentence", "셋째 문장"]);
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
  const shared = (typeKey: TypeKey, section: TypePageSection, locale: NarrateLocale) =>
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

  it("typePageOverlaps: 흐름 절 문장 쌍도 page 로 낸다", () => {
    const flowShared = handSentences({ "1:flow:0": "흐름 절끼리 겹침", "2:flow:0": "흐름 절끼리 겹침" });
    const flowData = {
      shared: flowShared,
      fixes: { ko: {}, en: {} },
      sentences: { ko: {}, en: {} },
      undividedTypes: [],
    };

    const pages = typePageOverlaps(flowData).filter((overlap) => overlap.kind === "page" && overlap.locale === "ko");

    expect(pages).toEqual([
      {
        kind: "page",
        locale: "ko",
        a: { typeKey: T(1), section: "flow", index: 0 },
        b: { typeKey: T(2), section: "flow", index: 0 },
        text: "흐름 절끼리 겹침",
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
