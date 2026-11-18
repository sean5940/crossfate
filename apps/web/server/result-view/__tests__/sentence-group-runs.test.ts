// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sentenceGroupRuns } from "../assemble";
import type { ReadingSentence, SentenceSource } from "../result-reading-source";

// 대조표에서 재물 행(axis:B1)·사업 행(domain:D)·성격 행(axis:A1)에 드는 출처와 행 값 밖(B1_split)인 출처다.
const WEALTH: SentenceSource = { system: "axis", verdict: "B1_positive", slot: 0 };
const BUSINESS: SentenceSource = { system: "domain", verdict: "D_nuance", slot: 0 };
const PERSONALITY: SentenceSource = { system: "axis", verdict: "A1_positive", slot: 0 };
const OUT_OF_VALUES: SentenceSource = { system: "axis", verdict: "B1_split", slot: 0 };

function list(...sources: SentenceSource[]): ReadingSentence[] {
  return sources.map((source, i) => ({ text: `문장${i}`, source: { ...source, slot: i } }));
}

describe("sentenceGroupRuns", () => {
  it("특징 문장 수가 0 이고 성격 설명 문장만 있으면 묶음 구간이 없다", () => {
    expect(sentenceGroupRuns(list(PERSONALITY, PERSONALITY), { personalityFeatureCount: 0 })).toEqual([]);
  });

  it("특징 문장 수가 2 이면 앞 두 문장이 성격 특징 구간 하나가 된다", () => {
    expect(sentenceGroupRuns(list(PERSONALITY, PERSONALITY, PERSONALITY, PERSONALITY), { personalityFeatureCount: 2 })).toEqual([
      { group: "personality_traits", start: 0, end: 2 },
    ]);
  });

  it("특징 문장 수가 문장 수보다 크면 성격 특징 구간이 문장 끝에서 멈춘다", () => {
    expect(sentenceGroupRuns(list(PERSONALITY, PERSONALITY, PERSONALITY), { personalityFeatureCount: 10 })).toEqual([
      { group: "personality_traits", start: 0, end: 3 },
    ]);
  });

  it("재물 문장 둘과 사업 문장 둘이 이어지면 재물 구간과 사업 구간으로 나뉜다", () => {
    expect(sentenceGroupRuns(list(WEALTH, WEALTH, BUSINESS, BUSINESS), { personalityFeatureCount: 0 })).toEqual([
      { group: "wealth_text", start: 0, end: 2 },
      { group: "business_text", start: 2, end: 4 },
    ]);
  });

  it("성격 특징 문장 뒤에 재물 문장이 이어져도 서로 다른 구간이다", () => {
    expect(sentenceGroupRuns(list(PERSONALITY, PERSONALITY, WEALTH, WEALTH), { personalityFeatureCount: 2 })).toEqual([
      { group: "personality_traits", start: 0, end: 2 },
      { group: "wealth_text", start: 2, end: 4 },
    ]);
  });

  it("재물 문장 사이에 묶음 없는 문장이 끼면 재물 구간이 둘로 갈린다", () => {
    expect(sentenceGroupRuns(list(WEALTH, OUT_OF_VALUES, WEALTH), { personalityFeatureCount: 0 })).toEqual([
      { group: "wealth_text", start: 0, end: 1 },
      { group: "wealth_text", start: 2, end: 3 },
    ]);
  });

  it("같은 소축에서 나왔어도 행 값 밖인 문장은 어느 묶음에도 들지 않는다", () => {
    expect(sentenceGroupRuns(list(OUT_OF_VALUES), { personalityFeatureCount: 0 })).toEqual([]);
  });

  it("특징 구간 안에 있는 재물 출처 문장은 성격 특징 구간에만 들고 재물 구간을 따로 만들지 않는다", () => {
    expect(sentenceGroupRuns(list(WEALTH), { personalityFeatureCount: 1 })).toEqual([
      { group: "personality_traits", start: 0, end: 1 },
    ]);
  });

  it("문장이 하나도 없으면 묶음 구간이 없다", () => {
    expect(sentenceGroupRuns([], { personalityFeatureCount: 3 })).toEqual([]);
  });
});
