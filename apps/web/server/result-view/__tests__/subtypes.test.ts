// @vitest-environment node
import { TYPE_KEYS } from "@crossfate/axes";
import { JUDGMENT_AUDIT } from "@crossfate/narrate";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { REFERENCE_TIME_2026_09_06, syntheticSample604 } from "@/test-support/timing-sample";

import { isDividedType } from "../../../../../packages/axes/src/subtypes";
import { sharedTypeSentences } from "../../../../../packages/narrate/src/subtypes/subtype-sentences";
import { ITEM_KEY_PATTERN, itemKeyOf } from "../reaction-items";
import { buildReadingBundle } from "../result-reading";
import type { ReadingSentence, ResultReading, SentenceSource } from "../result-reading-source";
import {
  SUBTYPE_CODES,
  SUBTYPE_SENTENCE_CODES,
  SUBTYPE_SYSTEM,
  TYPE_SENTENCE_JUDGMENTS,
  WEALTH_SECTION_ID,
  isTypeSentenceItemKey,
  isTypeSentenceSource,
  sentenceJudgmentKeyOf,
  subtypeCodeOf,
  typeCodeOf,
  variantOfSource,
} from "../subtypes";
import { traitAxisOfSource } from "../timing-item";

// 합성 표본 604명을 한 번씩 읽는다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const source = (system: string, verdict: string, slot: number): SentenceSource => ({ system, verdict, slot });

interface SampleReading {
  id: string;
  reading: ResultReading;
  type32: string;
}

let sampleReadings: SampleReading[] = [];

beforeAll(() => {
  sampleReadings = syntheticSample604().map(({ id, input }) => {
    const { reading, type32 } = buildReadingBundle(input, "ko", REFERENCE_TIME_2026_09_06);
    return { id, reading, type32 };
  });
});

function personalitySentences(reading: ResultReading): readonly ReadingSentence[] {
  return [...reading.personality.features, ...reading.personality.others];
}

function wealthSentences(reading: ResultReading): readonly ReadingSentence[] {
  const section = reading.sections.find((s) => s.id === WEALTH_SECTION_ID);
  return section?.kind === "sentences" ? section.sentences : [];
}

describe("세부형 코드", () => {
  it("subtype codes fit item key and ga4 value", () => {
    for (const code of SUBTYPE_CODES) {
      const key = itemKeyOf(source(SUBTYPE_SYSTEM, code, 0));
      expect(key, code).toMatch(ITEM_KEY_PATTERN);
      expect(key.length, code).toBeLessThanOrEqual(128);
      expect(code.length, code).toBeLessThanOrEqual(100);
    }
  });

  it("SUBTYPE_SENTENCE_CODES 는 SUBTYPE_CODES 의 부분집합이고 나눌 수 없는 유형의 코드가 없다", () => {
    for (const code of SUBTYPE_SENTENCE_CODES) {
      expect(SUBTYPE_CODES, code).toContain(code);
    }
    for (const typeKey of TYPE_KEYS.filter((key) => !isDividedType(key))) {
      for (const n of [1, 2] as const) {
        expect(SUBTYPE_SENTENCE_CODES, `${typeKey} ${n}`).not.toContain(subtypeCodeOf({ typeKey, n }));
      }
    }
  });

  it("코드는 나눌 수 있는 대유형마다 번호 1·2 를, 나눌 수 없는 대유형마다 1 만 붙인 61개이고 서로 겹치지 않는다", () => {
    expect(SUBTYPE_CODES).toHaveLength(29 * 2 + 3);
    expect(new Set(SUBTYPE_CODES).size).toBe(SUBTYPE_CODES.length);
    expect(SUBTYPE_CODES.slice(0, 2)).toEqual(["out-cir-fast-exp-late-1", "out-cir-fast-exp-late-2"]);
    expect(SUBTYPE_CODES.slice(-2)).toEqual(["acc-acc-slow-dep-early-1", "acc-acc-slow-dep-early-2"]);
  });

  it("나눌 수 없는 대유형은 번호 1 코드 하나만 있다", () => {
    for (const typeKey of TYPE_KEYS.filter((key) => !isDividedType(key))) {
      const prefix = typeCodeOf(typeKey);
      expect(SUBTYPE_CODES.filter((code) => code.startsWith(`${prefix}-`)), typeKey).toEqual([`${prefix}-1`]);
    }
  });

  it("문장 묶음이 있는 코드는 나눌 수 있는 대유형의 코드 58개이고 유형 키 순서다", () => {
    expect(SUBTYPE_SENTENCE_CODES).toHaveLength(58);
    expect(new Set(SUBTYPE_SENTENCE_CODES).size).toBe(58);
    expect(SUBTYPE_SENTENCE_CODES).toEqual(SUBTYPE_CODES.filter((code) => SUBTYPE_SENTENCE_CODES.includes(code)));
    expect(SUBTYPE_SENTENCE_CODES.slice(0, 2)).toEqual(["out-cir-fast-exp-late-1", "out-cir-fast-exp-late-2"]);
  });

  it("세부형 코드는 유형 코드 뒤에 번호를 붙인 꼴이다", () => {
    expect(subtypeCodeOf({ typeKey: "축적-순환-만전-확장-조기", n: 2 })).toBe("acc-cir-slow-exp-early-2");
  });

  it("방향 이름이 표에 없는 유형 키는 유형 코드를 만들지 못하고 던진다", () => {
    expect(() => typeCodeOf("발산-순환-속전-확장-없음")).toThrow("없음");
  });

  it("합성 표본 604명의 유형 키 서른두 개가 모두 결과 읽기의 type32 와 같은 유형 코드가 된다", () => {
    const seen = new Set<string>();
    for (const { id, reading, type32 } of sampleReadings) {
      expect(typeCodeOf(reading.typeKey), id).toBe(type32);
      seen.add(reading.typeKey);
    }
    expect([...seen].sort()).toEqual([...TYPE_KEYS].sort());
  });
});

describe("세부형 문장 출처", () => {
  it("subtype source maps to type axis", () => {
    for (const code of SUBTYPE_CODES) {
      const s = source(SUBTYPE_SYSTEM, code, 3);
      expect(traitAxisOfSource(s), code).toBe("type");
      expect(variantOfSource(s), code).toBe(code);
    }
  });

  it("세부형이 아닌 출처의 variant 는 없다", () => {
    expect(variantOfSource(source("domain", "A_positive", 0))).toBeUndefined();
    expect(variantOfSource(source("axis", "A1_negative", 1))).toBeUndefined();
    expect(variantOfSource(source("axis_e2", "early", 0))).toBeUndefined();
  });

  it("영역 문장의 판정 열쇠는 시스템과 영역 글자를 이은 꼴이다", () => {
    expect(sentenceJudgmentKeyOf(source("domain", "A_positive", 2))).toBe("domain:A");
    expect(sentenceJudgmentKeyOf(source("axis", "A1_negative", 0))).toBe("axis:A1");
  });
});

describe("유형 단위 문장 판정", () => {
  it("성격 절에서는 영역 A 의 두 쪽 문장이 참이다", () => {
    expect(isTypeSentenceSource(source("domain", "A_positive", 0), "personality")).toBe(true);
    expect(isTypeSentenceSource(source("domain", "A_negative", 2), "personality")).toBe(true);
  });

  it("재물 절에서는 영역 B 의 두 쪽 문장이 참이다", () => {
    expect(isTypeSentenceSource(source("domain", "B_positive", 1), "wealth")).toBe(true);
    expect(isTypeSentenceSource(source("domain", "B_negative", 4), "wealth")).toBe(true);
  });

  it("isTypeSentenceSource 가 체계 갈림 한 줄(영역 nuance)에는 거짓이다", () => {
    expect(isTypeSentenceSource(source("domain", "A_nuance", 0), "personality")).toBe(false);
    expect(isTypeSentenceSource(source("domain", "B_nuance", 0), "wealth")).toBe(false);
  });

  it("소축 문장·세부형 문장·시기 문장은 어느 절에서도 거짓이다", () => {
    for (const section of ["personality", "wealth"] as const) {
      expect(isTypeSentenceSource(source("axis", "A1_positive", 0), section)).toBe(false);
      expect(isTypeSentenceSource(source("axis", "B1_negative", 1), section)).toBe(false);
      expect(isTypeSentenceSource(source(SUBTYPE_SYSTEM, "out-cir-fast-exp-late-1", 0), section)).toBe(false);
      expect(isTypeSentenceSource(source("axis_e2", "early", 0), section)).toBe(false);
    }
  });

  it("다른 절의 영역 문장은 거짓이다", () => {
    expect(isTypeSentenceSource(source("domain", "B_positive", 0), "personality")).toBe(false);
    expect(isTypeSentenceSource(source("domain", "A_positive", 0), "wealth")).toBe(false);
    expect(isTypeSentenceSource(source("domain", "D_positive", 0), "personality")).toBe(false);
  });

  it("항목 키로 물어도 출처로 물을 때와 같고 꼴이 깨진 키는 거짓이다", () => {
    const sources = [
      source("domain", "A_positive", 0),
      source("domain", "A_nuance", 0),
      source("axis", "A1_positive", 1),
      source(SUBTYPE_SYSTEM, "out-cir-fast-exp-late-1", 0),
      source("domain", "B_negative", 3),
    ];
    for (const s of sources) {
      for (const section of ["personality", "wealth"] as const) {
        expect(isTypeSentenceItemKey(itemKeyOf(s), section), itemKeyOf(s)).toBe(isTypeSentenceSource(s, section));
      }
    }
    expect(isTypeSentenceItemKey("domain:A_positive", "personality")).toBe(false);
    expect(isTypeSentenceItemKey("domain:A_positive:x", "personality")).toBe(false);
    expect(isTypeSentenceItemKey("domain:A_positive:0:1", "personality")).toBe(false);
  });
});

describe("판정 열쇠와 604명 표본의 읽기", () => {
  it("판정 열쇠가 대조표 성격·재물 영역 행(소축 없음)과 같다", () => {
    const keysOf = (area: "personality" | "wealth") =>
      JUDGMENT_AUDIT.filter((row) => row.area === area && row.subAxis === null).map((row) => row.system);
    expect(keysOf("personality")).toEqual(TYPE_SENTENCE_JUDGMENTS.personality);
    expect(keysOf("wealth")).toEqual(TYPE_SENTENCE_JUDGMENTS.wealth);
  });

  it("재물 구획은 604명 읽기 모두에 문장 구획으로 있다", () => {
    for (const { id, reading } of sampleReadings) {
      const section = reading.sections.find((s) => s.id === WEALTH_SECTION_ID);
      expect(section?.kind, id).toBe("sentences");
    }
  });

  it("성격 설명에서 참인 문장의 글은 공용 목록의 같은 slot 글과 같다", () => {
    let matched = 0;
    for (const { id, reading } of sampleReadings) {
      const shared = sharedTypeSentences(reading.typeKey, "personality", "ko");
      for (const sentence of personalitySentences(reading)) {
        if (!isTypeSentenceSource(sentence.source, "personality")) continue;
        expect(sentence.text, `${id} ${sentence.source.slot}`).toBe(shared[sentence.source.slot]);
        matched += 1;
      }
    }
    expect(matched).toBeGreaterThan(0);
  });

  it("재물 구획에서 참인 문장의 글은 공용 목록의 같은 slot 글과 같다", () => {
    let matched = 0;
    for (const { id, reading } of sampleReadings) {
      const shared = sharedTypeSentences(reading.typeKey, "wealth", "ko");
      for (const sentence of wealthSentences(reading)) {
        if (!isTypeSentenceSource(sentence.source, "wealth")) continue;
        expect(sentence.text, `${id} ${sentence.source.slot}`).toBe(shared[sentence.source.slot]);
        matched += 1;
      }
    }
    expect(matched).toBeGreaterThan(0);
  });

  it("참인 영역 문장의 쪽은 유형 키의 그 영역 칸이 정한 쪽과 같다", () => {
    for (const { id, reading } of sampleReadings) {
      const [areaA, areaB] = reading.typeKey.split("-") as [string, string];
      const wantA = areaA === "발산" ? "A_positive" : "A_negative";
      const wantB = areaB === "순환" ? "B_positive" : "B_negative";
      for (const s of personalitySentences(reading).filter((x) => isTypeSentenceSource(x.source, "personality"))) {
        expect(s.source.verdict, id).toBe(wantA);
      }
      for (const s of wealthSentences(reading).filter((x) => isTypeSentenceSource(x.source, "wealth"))) {
        expect(s.source.verdict, id).toBe(wantB);
      }
    }
  });
});
