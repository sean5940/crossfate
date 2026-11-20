// @vitest-environment node
import { TYPE_PAGE_FIXES, typePageFixTargets } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { listFormalViolations } from "../../../lib/copy/haeyo";
import { listKoreanResultSentences } from "../korean-sentences";
import { findStyleViolations } from "../style-rules";

vi.setConfig({ testTimeout: 60_000 });

const fixSentences = () => listKoreanResultSentences().filter((sentence) => sentence.key.startsWith("type_page_fix."));

describe("유형 페이지 한국어 새 문장 (ADR-0045 2.4)", () => {
  const written = Object.values(TYPE_PAGE_FIXES.ko).flatMap((sections) =>
    Object.values(sections ?? {}).flatMap((lines) => Object.values(lines)),
  );

  it("listKoreanResultSentences 가 새 문장 전부를 낸다", () => {
    const keys = new Set(fixSentences().map((sentence) => sentence.text));

    expect(written).toHaveLength(typePageFixTargets("ko").length);
    for (const text of written) expect(keys.has(text)).toBe(true);
  });

  it("문체 규칙(ADR-0019) 위반이 0 이다", () => {
    const violations = fixSentences()
      .map((sentence) => ({ key: sentence.key, rules: findStyleViolations(sentence.text).map((hit) => hit.ruleId) }))
      .filter((entry) => entry.rules.length > 0);

    expect(violations).toEqual([]);
  });

  it("해요체 검사(ADR-0029) 위반이 0 이다", () => {
    const sentences = fixSentences().map((sentence) => ({ source: "type-page-fixes-ko", key: sentence.key, text: sentence.text }));

    expect(sentences.length).toBeGreaterThan(0);
    expect(listFormalViolations(sentences)).toEqual([]);
  });

  it("「반드시」·「틀림없이」·「확실히」가 한 문장에도 없다", () => {
    for (const text of written) {
      for (const word of ["반드시", "틀림없이", "확실히"]) expect(text, word).not.toContain(word);
    }
  });
});
