import { describe, expect, it } from "vitest";

import globalEn from "@/i18n/legal/GLOBAL.en.json";
import krKo from "@/i18n/legal/KR.ko.json";
import type { LegalDocument } from "@/lib/legal";
import { LEGAL_AGE_CLAUSE_EN } from "@/server/legal/age-clause";

/** JSON 안의 모든 문자열(제목·소제목·문단, 이전 판 포함)을 모은다. */
function collectStrings(node: unknown): string[] {
  if (typeof node === "string") return [node];
  if (Array.isArray(node)) return node.flatMap(collectStrings);
  if (node !== null && typeof node === "object") return Object.values(node).flatMap(collectStrings);
  return [];
}

const globalEnDocs = globalEn as unknown as LegalDocument[];

describe("약관 나이 문장", () => {
  it("한국어 판 파일은 지금 판과 이전 판 어디에도 14세 나이 기준을 적지 않는다", () => {
    expect(collectStrings(krKo).filter((text) => text.includes("14세"))).toEqual([]);
  });

  it("영어 이용약관과 처리방침에는 만 13세 미만 이용 불가 문장이 문단 하나로 한 번씩 들어 있다", () => {
    for (const slug of ["terms", "privacy"]) {
      const doc = globalEnDocs.find((d) => d.slug === slug);
      const paragraphs = doc?.sections.flatMap((s) => s.paragraphs) ?? [];
      expect(paragraphs.filter((p) => p === LEGAL_AGE_CLAUSE_EN).length, slug).toBe(1);
    }
  });
});
