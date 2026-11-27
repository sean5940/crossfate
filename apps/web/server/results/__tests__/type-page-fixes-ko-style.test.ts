// @vitest-environment node
/**
 * 한국어 유형 페이지 새 문장(`TYPE_PAGE_FIXES.ko`)의 문체 시험(ADR-0053 2.1).
 * 문체 규칙 위반 0, 해요체 끝맺음, 단정 낱말 0개를 본다. 같은 문장은 `listKoreanResultSentences` 에도 들어 결과 문체 시험을 함께 받는다.
 */
import { TYPE_PAGE_FIXES } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { findFormalEndings } from "../../../lib/copy/haeyo";
import { listKoreanResultSentences } from "../korean-sentences";
import { findStyleViolations } from "../style-rules";

const ASSERTIVE_WORDS = ["반드시", "틀림없이", "확실히"] as const;

/** `유형 키.절[자리]` 와 글이다. */
function fixedSentences(): { key: string; text: string }[] {
  return Object.entries(TYPE_PAGE_FIXES.ko).flatMap(([typeKey, sections]) =>
    Object.entries(sections ?? {}).flatMap(([section, slots]) =>
      Object.entries(slots ?? {}).map(([index, text]) => ({ key: `${typeKey}.${section}[${index}]`, text })),
    ),
  );
}

describe("한국어 유형 페이지 새 문장 문체", () => {
  const sentences = fixedSentences();

  it("새 문장이 1050개다", () => {
    expect(sentences).toHaveLength(1050);
  });

  it("문체 규칙(금지어·연결어미 뒤 쉼표) 위반이 없다", () => {
    const violating = sentences.flatMap((s) => findStyleViolations(s.text).map((hit) => `${s.key} [${hit.ruleId} "${hit.matched}"] ${s.text}`));
    expect(violating).toEqual([]);
  });

  it("해요체로 끝맺고 합쇼체 끝맺음이 없다", () => {
    const formal = sentences.flatMap((s) => findFormalEndings(s.text).map((hit) => `${s.key} [${hit.matched}] ${s.text}`));
    const notHaeyo = sentences.filter((s) => !/[요죠]$/.test(s.text.replace(/[.?!…\s"'”’)]+$/u, ""))).map((s) => `${s.key} ${s.text}`);
    expect(formal).toEqual([]);
    expect(notHaeyo).toEqual([]);
  });

  it("단정 낱말(반드시·틀림없이·확실히)이 0개다", () => {
    expect(sentences.filter((s) => ASSERTIVE_WORDS.some((word) => s.text.includes(word))).map((s) => `${s.key} ${s.text}`)).toEqual([]);
  });

  it("결과 문체 시험 입력(listKoreanResultSentences)에 새 문장이 모두 든다", () => {
    const listed = new Set(listKoreanResultSentences().map((s) => s.text));
    expect(sentences.filter((s) => !listed.has(s.text)).map((s) => s.key)).toEqual([]);
  });
});
