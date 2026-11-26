import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import { normalizeSentenceForOverlap, sharedTypeSentences, type SubtypeSection } from "../subtype-sentences";
import { TYPE_PAGE_FIXES, typePageFixTargets, typePageOverlaps, typePageSentences } from "../type-page-fixes";
import { TYPE_PAGE_FIXES_KO } from "../type-page-fixes-ko";

const SECTIONS: readonly SubtypeSection[] = ["personality", "wealth"];

/** 기록의 모든 칸을 `유형 절 자리` 꼴 글로 낸다. 정렬은 위치 목록과 같은 훑기 순서다. */
function filledCells(): string[] {
  const cells: string[] = [];
  for (const typeKey of TYPE_KEYS) {
    for (const section of SECTIONS) {
      const fixed = TYPE_PAGE_FIXES_KO[typeKey]?.[section] ?? {};
      for (const index of Object.keys(fixed).map(Number).sort((a, b) => a - b)) cells.push(`${typeKey} ${section} ${index}`);
    }
  }
  return cells;
}

function newSentences(): { at: string; text: string; shared: string }[] {
  return typePageFixTargets("ko").map(({ typeKey, section, index }) => ({
    at: `${typeKey} ${section} ${index}`,
    text: TYPE_PAGE_FIXES_KO[typeKey]?.[section]?.[index] ?? "",
    shared: sharedTypeSentences(typeKey, section, "ko")[index] ?? "",
  }));
}

describe("type page fixes ko", () => {
  it("기록 칸이 typePageFixTargets('ko') 위치와 빠진 것도 더한 것도 없이 같다", () => {
    const targets = typePageFixTargets("ko").map(({ typeKey, section, index }) => `${typeKey} ${section} ${index}`);

    expect(targets).toHaveLength(420);
    expect(filledCells()).toEqual(targets);
    expect(TYPE_PAGE_FIXES.ko).toBe(TYPE_PAGE_FIXES_KO);
  });

  it("한국어 유형 페이지 문장끼리도 세부형 문장과도 겹치는 쌍이 없다", () => {
    expect(typePageOverlaps().filter((overlap) => overlap.locale === "ko")).toEqual([]);
  });

  it("고친 위치 밖 문장과 절별 목록 길이는 공용 목록 그대로다", () => {
    const fixedAt = new Set(typePageFixTargets("ko").map(({ typeKey, section, index }) => `${typeKey} ${section} ${index}`));
    const changedOutside: string[] = [];
    for (const typeKey of TYPE_KEYS) {
      for (const section of SECTIONS) {
        const shared = sharedTypeSentences(typeKey, section, "ko");
        const page = typePageSentences(typeKey, section, "ko");
        expect(page, `${typeKey} ${section}`).toHaveLength(shared.length);
        page.forEach((text, index) => {
          if (!fixedAt.has(`${typeKey} ${section} ${index}`) && text !== shared[index]) {
            changedOutside.push(`${typeKey} ${section} ${index}`);
          }
        });
      }
    }
    expect(changedOutside).toEqual([]);
  });

  it("새 문장은 비어 있지 않고 해요체로 끝나며 쉼표를 쓰지 않는다", () => {
    const bad = newSentences()
      .filter(({ text }) => text.trim() === "" || !/요\.$/.test(text) || text.includes(","))
      .map(({ at, text }) => `${at}: ${text}`);

    expect(bad).toEqual([]);
  });

  it("새 문장에 단정 낱말이 없다", () => {
    const bad = newSentences()
      .filter(({ text }) => /반드시|틀림없이|확실히/.test(text))
      .map(({ at, text }) => `${at}: ${text}`);

    expect(bad).toEqual([]);
  });

  it("새 문장 길이는 고치는 자리 공용 문장의 절반에서 두 배 사이다", () => {
    const bad = newSentences()
      .filter(({ text, shared }) => text.length < shared.length / 2 || text.length > shared.length * 2)
      .map(({ at, text, shared }) => `${at}: ${text.length} / ${shared.length}`);

    expect(bad).toEqual([]);
  });

  it("새 문장은 고치는 자리 공용 문장과 정규화 뒤 같지 않다", () => {
    const same = newSentences()
      .filter(({ text, shared }) => normalizeSentenceForOverlap(text, "ko") === normalizeSentenceForOverlap(shared, "ko"))
      .map(({ at }) => at);

    expect(same).toEqual([]);
  });
});
