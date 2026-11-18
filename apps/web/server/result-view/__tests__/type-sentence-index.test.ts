// @vitest-environment node
import { sharedTypeSentences, type SubtypeSection } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { subtypeFixtureInputs } from "@/test-support/subtype-sample";
import { syntheticSample604 } from "@/test-support/timing-sample";

import { buildResultReading } from "../result-reading";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { applySubtypeSentences, subtypeResultKindOf } from "../subtype-reading";
import { WEALTH_SECTION_ID, isTypeSentenceSource, typeSentenceIndexOf } from "../subtypes";

// 표본 결과 읽기를 여러 번 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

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
          const shared = sharedTypeSentences(reading.typeKey, section, locale);
          const indexes: number[] = [];
          for (const { text, source } of list) {
            const index = typeSentenceIndexOf(source, section);
            if (index === null) continue;
            expect(text, `${locale} ${id} ${section} ${index}`).toBe(shared[index]);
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
        expect(after, id).toEqual(before);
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
});
