// @vitest-environment node
import { TYPE_KEYS, isDividedType } from "@crossfate/axes";
import { sharedTypeSentences, typePageSentences } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } from "../../results/selection-snapshot";
import { buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading, SentenceSource } from "../result-reading-source";
import {
  applySubtypeSentences,
  applyTypePageSentences,
  subtypeKindOfFeatures,
  subtypeResultKindOf,
  typeJudgmentSentencesOf,
} from "../subtype-reading";
import { SUBTYPE_SYSTEM, WEALTH_SECTION_ID, subtypeCodeOf, typeSentenceIndexOf } from "../subtypes";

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

describe("apply type page sentences keeps slots", () => {
  const undivided = TYPE_KEYS.filter((key) => !isDividedType(key));
  const divided = TYPE_KEYS.filter((key) => isDividedType(key));
  const typeKey = undivided[0]!;

  const baseReading = (locale: string): ResultReading =>
    ({
      locale,
      subtype: { code: "t00-1", typeKey, n: 1, axis: null },
      personality: {
        features: [
          { text: "소축 문장", source: { system: "axis", verdict: "A1_positive", slot: 0 } },
          { text: "원문 성격 0", source: { system: "domain", verdict: "A_positive", slot: 0 } },
          { text: "갈림 한 줄", source: { system: "domain", verdict: "A_nuance", slot: 0 } },
          { text: "원문 성격 3", source: { system: "domain", verdict: "A_negative", slot: 3 } },
        ],
        others: [{ text: "원문 성격 5", source: { system: "domain", verdict: "A_positive", slot: 5 } }],
      },
      sections: [
        { kind: "sentences", id: WEALTH_SECTION_ID, sentences: [{ text: "원문 재물 1", source: { system: "domain", verdict: "B_positive", slot: 1 } }] },
        { kind: "sentences", id: "domain_c", sentences: [{ text: "관계 문장", source: { system: "domain", verdict: "C_positive", slot: 1 }}] },
      ],
    }) as unknown as ResultReading;

  it("나눌 수 없는 대유형은 대유형 판정 자리 문장만 유형 페이지 문장으로 바꾸고 출처·순서·개수는 그대로다", () => {
    const reading = baseReading("ko");

    const applied = applyTypePageSentences(reading, typeKey);

    const personality = typePageSentences(typeKey, "personality", "ko");
    const wealth = typePageSentences(typeKey, "wealth", "ko");
    expect(applied.personality.features.map((s) => s.text)).toEqual(["소축 문장", personality[0], "갈림 한 줄", personality[3]]);
    expect(applied.personality.others.map((s) => s.text)).toEqual([personality[5]]);
    const wealthSection = applied.sections[0]!;
    expect(wealthSection.kind === "sentences" && wealthSection.sentences.map((s) => s.text)).toEqual([wealth[1]]);
    expect(applied.sections[1]).toBe(reading.sections[1]);
    expect(applied.personality.features.map((s) => s.source)).toEqual(reading.personality.features.map((s) => s.source));
    expect(applied.subtype).toBe(reading.subtype);
  });

  it("나눌 수 있는 대유형은 그대로 돌려준다", () => {
    const reading = baseReading("ko");

    expect(applyTypePageSentences(reading, divided[0]!)).toBe(reading);
  });

  it("ko·en 밖 로캘은 그대로 돌려준다", () => {
    const reading = baseReading("ja");

    expect(applyTypePageSentences(reading, typeKey)).toBe(reading);
  });

  it("applySubtypeSentences 가 가르는 소축이 없는 결과에 이 바꾸기를 부르고 코드를 채운다", () => {
    const reading = baseReading("ko");

    const applied = applySubtypeSentences(reading, { typeKey, n: 1, axis: null });

    expect(applied.subtype.code).toBe(subtypeCodeOf({ typeKey, n: 1 }));
    expect(applied.personality.features[1]!.text).toBe(typePageSentences(typeKey, "personality", "ko")[0]);
  });
});

describe("undivided results follow type page sentences (ko)", () => {
  it("나눌 수 없는 대유형 개인 결과의 성격·재물 문장은 유형 페이지 문장과 같고 옵션을 끄면 공용 문장 그대로다", async () => {
    let checked = 0;
    for (const { input } of SELECTION_FIXTURE_INPUTS) {
      const plain = await buildResultReading(input, "ko", SELECTION_REFERENCE_TIME, { subtypeSentences: false });
      if (plain.subtype.axis !== null) continue;
      const followed = await buildResultReading(input, "ko", SELECTION_REFERENCE_TIME);
      const { typeKey } = plain.subtype;

      const compare = (sentences: readonly ReadingSentence[], section: "personality" | "wealth") =>
        sentences.forEach((sentence) => {
          const index = typeSentenceIndexOf(sentence.source, section);
          if (index === null) return;
          checked++;
          expect(sentence.text).toBe(typePageSentences(typeKey, section, "ko")[index]);
        });
      compare(followed.personality.features, "personality");
      compare(followed.personality.others, "personality");
      for (const section of followed.sections) {
        if (section.kind === "sentences" && section.id === WEALTH_SECTION_ID) compare(section.sentences, "wealth");
      }

      // 끈 쪽은 공용 문장 그대로다.
      for (const sentence of plain.personality.features) {
        const index = typeSentenceIndexOf(sentence.source, "personality");
        if (index !== null) expect(sentence.text).toBe(sharedTypeSentences(typeKey, "personality", "ko")[index]);
      }
      expect(followed.personality.features.map((s) => s.source)).toEqual(plain.personality.features.map((s) => s.source));
    }
    expect(checked).toBeGreaterThan(0);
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
