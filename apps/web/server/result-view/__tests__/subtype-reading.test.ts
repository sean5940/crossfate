// @vitest-environment node
import { describe, expect, it } from "vitest";

import type { ReadingSentence, ResultReading, SentenceSource } from "../result-reading-source";
import { subtypeKindOfFeatures, subtypeResultKindOf, typeJudgmentSentencesOf } from "../subtype-reading";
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

describe("typeJudgmentSentencesOf", () => {
  it("세부형 출처 문장만 영역 판정 출처로 되돌리고 글·순서·자리 번호와 다른 출처 문장은 그대로 둔다", () => {
    const input: ReadingSentence[] = [
      { text: "소축", source: { system: "axis", verdict: "A1_positive", slot: 0 } },
      { text: "세부형 첫째", source: { system: SUBTYPE_SYSTEM, verdict: "t01-2", slot: 2 } },
      { text: "갈림", source: { system: "domain", verdict: "A_nuance", slot: 0 } },
      { text: "세부형 둘째", source: { system: SUBTYPE_SYSTEM, verdict: "t01-2", slot: 4 } },
    ];

    const reverted = typeJudgmentSentencesOf(input, "B");

    expect(reverted).toEqual([
      input[0],
      { text: "세부형 첫째", source: { system: "domain", verdict: "B_positive", slot: 2 } },
      input[2],
      { text: "세부형 둘째", source: { system: "domain", verdict: "B_positive", slot: 4 } },
    ]);
    expect(input[1]?.source.system).toBe(SUBTYPE_SYSTEM);
  });

});

describe("subtypeResultKindOf", () => {
  const readingOf = (axis: "A1" | null, features: readonly ReadingSentence[]): ResultReading =>
    ({
      subtype: { code: "", typeKey: "발산-순환-속전-확장-만기", n: 1, axis },
      personality: { features, others: [] },
    }) as unknown as ResultReading;
  const domainFeatures = [...axisSentences.slice(0, 4), sentence("domain", "A_positive", 2)];

  it("결과 읽기에 가르는 소축이 없으면 성격 특징에 영역 문장이 있어도 undivided 다", () => {
    expect(subtypeResultKindOf(readingOf(null, domainFeatures))).toBe("undivided");
  });

  it("결과 읽기에 가르는 소축이 있으면 성격 특징의 영역 문장으로 subtype-trait 다", () => {
    expect(subtypeResultKindOf(readingOf("A1", domainFeatures))).toBe("subtype-trait");
  });
});
