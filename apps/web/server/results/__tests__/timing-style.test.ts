// @vitest-environment node
import { E2_E3_TRAIT_SENTENCES, TIMING_SENTENCES } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { findStyleViolations } from "../style-rules";

describe("시기 문장의 한국어 문체", () => {
  it("E2·E3 특징 문장 전부에서 문체 규칙 위반이 나오지 않는다", () => {
    const { e2, e3 } = E2_E3_TRAIT_SENTENCES.ko;
    const lines = [...e2.early, ...e2.mid, ...e2.late, ...e3.positive, ...e3.negative];
    const violating = lines
      .map((text) => ({ text, rules: findStyleViolations(text).map((hit) => hit.ruleId) }))
      .filter((line) => line.rules.length > 0)
      .map((line) => `${line.text} [${line.rules.join(",")}]`);
    expect(lines.length).toBeGreaterThan(0);
    expect(violating, "위반 글").toEqual([]);
  });

  it("고정 시기 문장 세 개에서 문체 규칙 위반이 나오지 않는다", () => {
    const lines = [TIMING_SENTENCES.ko.early, TIMING_SENTENCES.ko.mid, TIMING_SENTENCES.ko.late];
    const violating = lines
      .map((text) => ({ text, rules: findStyleViolations(text).map((hit) => hit.ruleId) }))
      .filter((line) => line.rules.length > 0)
      .map((line) => `${line.text} [${line.rules.join(",")}]`);
    expect(violating, "위반 글").toEqual([]);
  });
});
