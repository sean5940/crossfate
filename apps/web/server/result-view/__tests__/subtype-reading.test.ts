// @vitest-environment node
import { describe, expect, it } from "vitest";

import type { ReadingSentence, SentenceSource } from "../result-reading-source";
import { subtypeKindOfFeatures } from "../subtype-reading";
import { SUBTYPE_SYSTEM } from "../subtypes";

const sentence = (system: string, verdict: string, slot: number): ReadingSentence => ({
  text: "문장",
  source: { system, verdict, slot } satisfies SentenceSource,
});

const axisSentences = [
  sentence("axis", "A1_positive", 0),
  sentence("axis", "A1_positive", 1),
  sentence("axis", "A2_positive", 0),
  sentence("axis", "A2_positive", 1),
  sentence("axis", "A3_positive", 0),
];

describe("subtypeKindOfFeatures", () => {
  it("나눌 수 있는 대유형이고 성격 특징에 영역 문장이 있으면 subtype-trait 다", () => {
    const features = [...axisSentences.slice(0, 4), sentence("domain", "A_positive", 2)];

    expect(subtypeKindOfFeatures(true, features)).toBe("subtype-trait");
  });

  it("나눌 수 있는 대유형이고 성격 특징에 세부형 출처 문장이 있으면 subtype-trait 다", () => {
    const features = [...axisSentences.slice(0, 4), sentence(SUBTYPE_SYSTEM, "t01-1", 2)];

    expect(subtypeKindOfFeatures(true, features)).toBe("subtype-trait");
  });

  it("나눌 수 있는 대유형이고 성격 특징이 모두 소축 문장이면 axis-only 다", () => {
    expect(subtypeKindOfFeatures(true, axisSentences)).toBe("axis-only");
  });

  it("나눌 수 있는 대유형이고 성격 특징에 체계 갈림 한 줄(nuance)만 있으면 axis-only 다", () => {
    const features = [...axisSentences.slice(0, 4), sentence("domain", "A_nuance", 0)];

    expect(subtypeKindOfFeatures(true, features)).toBe("axis-only");
  });

  it("나눌 수 있는 대유형이고 성격 특징이 비어 있으면 axis-only 다", () => {
    expect(subtypeKindOfFeatures(true, [])).toBe("axis-only");
  });

  it("나눌 수 없는 대유형은 성격 특징에 영역 문장이 있어도 undivided 다", () => {
    const features = [...axisSentences.slice(0, 4), sentence("domain", "A_negative", 2)];

    expect(subtypeKindOfFeatures(false, features)).toBe("undivided");
  });
});
