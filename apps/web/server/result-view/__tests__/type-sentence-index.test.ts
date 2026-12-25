// @vitest-environment node
import { computeAxes, subtypeOf } from "@crossfate/axes";
import { sharedTypeSentences, subtypeSentences, typePageSentences, type SubtypeSection } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { subtypeFixtureInputs } from "@/test-support/subtype-sample";
import { syntheticSample604 } from "@/test-support/timing-sample";

import { followTypePageSentences } from "../follow-type-page";
import { buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { applySubtypeSentences, subtypeResultKindOf } from "../subtype-reading";
import {
  SUBTYPE_SYSTEM,
  WEALTH_SECTION_ID,
  isTypeSentenceSource,
  subtypeCodeOf,
  typeSentenceIndexOf,
} from "../subtypes";

// 표본 결과 읽기를 여러 번 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});

/** 그 쪽 공용 문장 목록이다. 문장 쪽은 영역 평균 부호가 정해 유형 글자와 다를 수 있어 출처의 쪽으로 목록을 고른다. */
function sharedOfSource(verdict: string, section: SubtypeSection, locale: "ko" | "en"): readonly string[] {
  const side = verdict.endsWith("_positive");
  const [a, b] = section === "personality" ? [side ? "발산" : "축적", "축적"] : ["축적", side ? "순환" : "축적"];
  return sharedTypeSentences(`${a}-${b}-만전-심화-조기`, section, locale);
}

const SAMPLE_HEAD = syntheticSample604().slice(0, 30);

function wealthOf(reading: ResultReading): readonly ReadingSentence[] {
  const section = reading.sections.find((s) => s.kind === "sentences" && s.id === WEALTH_SECTION_ID);
  return section?.kind === "sentences" ? section.sentences : [];
}

describe("공용 목록 순번", () => {
  it("type sentence index matches shared list", async () => {
    let checked = 0;
    for (const locale of ["ko", "en"] as const) {
      for (const { id, input } of SAMPLE_HEAD) {
        const reading = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
        const bySection: readonly [SubtypeSection, readonly ReadingSentence[]][] = [
          ["personality", [...reading.personality.features, ...reading.personality.others]],
          ["wealth", wealthOf(reading)],
        ];
        for (const [section, list] of bySection) {
          const indexes: number[] = [];
          for (const { text, source } of list) {
            const index = typeSentenceIndexOf(source, section);
            if (index === null) continue;
            expect(text, `${locale} ${id} ${section} ${index}`).toBe(sharedOfSource(source.verdict, section, locale)[index]);
            indexes.push(index);
            checked += 1;
          }
          expect(new Set(indexes).size, `${locale} ${id} ${section}`).toBe(indexes.length);
        }
      }
    }
    // 유형 단위 문장이 하나도 없으면 순번 대조가 한 번도 돌지 않는다.
    expect(checked).toBeGreaterThan(0);
  });

  it("공용 목록 길이는 두 쪽이 같아 문장 쪽이 유형 글자와 달라도 같은 순번의 세부형 문장이 있다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const section of ["personality", "wealth"] as const) {
        const area = section === "personality" ? "A" : "B";
        expect(sharedOfSource(`${area}_positive`, section, locale)).toHaveLength(
          sharedOfSource(`${area}_negative`, section, locale).length,
        );
      }
    }
  });
});

describe("세부형 문장 바꾸기", () => {
  it("apply subtype sentences keeps slots", async () => {
    const kinds = new Set<string>();
    for (const { id, input } of subtypeFixtureInputs()) {
      const before = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
      const kind = subtypeResultKindOf(before);
      kinds.add(kind);

      const after = applySubtypeSentences(before, before.subtype);

      if (kind === "undivided") {
        // 나눌 수 없는 대유형은 세부형 문장 없이 유형 페이지 다섯 절 문장만 따른다(ADR-0053 2.2).
        expect(after, id).toEqual(followTypePageSentences(before, before.typeKey));
        continue;
      }
      if (kind === "axis-only") expect(after.personality.features, id).toEqual(before.personality.features);
      const pairs: readonly [SubtypeSection, readonly ReadingSentence[], readonly ReadingSentence[]][] = [
        ["personality", before.personality.features, after.personality.features],
        ["personality", before.personality.others, after.personality.others],
        ["wealth", wealthOf(before), wealthOf(after)],
      ];
      for (const [section, left, right] of pairs) {
        expect(right.length, `${id} ${section}`).toBe(left.length);
        left.forEach((sentence, i) => {
          if (!isTypeSentenceSource(sentence.source, section)) expect(right[i], `${id} ${section} ${i}`).toEqual(sentence);
        });
      }
      expect(after.sections.map((s) => s.id), id).toEqual(before.sections.map((s) => s.id));
    }
    // 세 갈래가 모두 있어야 갈래마다 다른 단언이 한 번씩 돈다.
    expect([...kinds].sort()).toEqual(["axis-only", "subtype-trait", "undivided"]);
  });

  it("나눌 수 있는 대유형의 대유형 판정 자리 문장은 한국어·영어 모두 그 세부형 문장과 세부형 출처로 바뀌고 나머지 문장은 그대로다", async () => {
    let replaced = 0;
    for (const locale of ["ko", "en"] as const) {
      for (const { id, input } of subtypeFixtureInputs()) {
        const before = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
        const after = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME);
        const { typeKey, n, code, axis } = after.subtype;
        const pairs: readonly [SubtypeSection, readonly ReadingSentence[], readonly ReadingSentence[]][] = [
          ["personality", before.personality.features, after.personality.features],
          ["personality", before.personality.others, after.personality.others],
          ["wealth", wealthOf(before), wealthOf(after)],
        ];
        for (const [section, left, right] of pairs) {
          left.forEach((sentence, i) => {
            const label = `${locale} ${id} ${section} ${i}`;
            const index = typeSentenceIndexOf(sentence.source, section);
            if (index === null) {
              expect(right[i], label).toEqual(sentence);
              return;
            }
            if (axis === null) {
              // 나눌 수 없는 대유형은 출처를 두고 글만 유형 페이지 같은 절 같은 순번 글이다(ADR-0053 2.2).
              expect(right[i], label).toEqual({ ...sentence, text: typePageSentences(typeKey, section, locale)[index] });
              return;
            }
            const text = subtypeSentences(typeKey, n, section, locale)[index];
            expect(text, label).toBeDefined();
            expect(right[i], label).toEqual({ text, source: { system: SUBTYPE_SYSTEM, verdict: code, slot: index } });
            replaced += 1;
          });
        }
      }
    }
    // 바뀐 문장이 하나도 없으면 위 단언이 한 번도 안 돈다.
    expect(replaced).toBeGreaterThan(0);
  });

  it("세부형 문장 자료가 없는 로캘이면 문장과 출처는 그대로이고 세부형 코드만 채워진다", async () => {
    const divided = subtypeFixtureInputs().find(({ input }) => subtypeOf(computeAxes(input)).axis !== null);
    expect(divided).toBeDefined();
    const input = divided!.input;
    const before = await buildResultReading(input, "ko", REGRESSION_REFERENCE_TIME, { subtypeSentences: false });
    const unfilled: ResultReading = { ...before, locale: "id", subtype: { ...before.subtype, code: "" } };

    const after = applySubtypeSentences(unfilled, unfilled.subtype);

    expect(after).toEqual({ ...unfilled, subtype: { ...unfilled.subtype, code: subtypeCodeOf(unfilled.subtype) } });
    expect(after.subtype.code).not.toBe("");
  });
});
