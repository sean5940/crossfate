// @vitest-environment node
import { describe, expect, it } from "vitest";
import { FORTUNE_SUMMARY_LINES, pickFortuneSummary } from "../fortune-summary";
import type { ReadingSentence } from "../result-reading-source";

function sentence(text: string): ReadingSentence {
  return { text, source: { system: "stage", verdict: "plain", slot: 3 } };
}

function texts(lines: readonly ReadingSentence[]): string[] {
  return lines.map((l) => l.text);
}

describe("운세 요약 고르기", () => {
  it("올해 3줄과 이달 2줄이 있으면 올해 이달 올해 순으로 3줄만 내고 짧은 요약이 아니다", () => {
    const result = pickFortuneSummary(
      ["y1", "y2", "y3"].map(sentence),
      ["m1", "m2"].map(sentence),
    );
    expect(texts(result.lines)).toEqual(["y1", "m1", "y2"]);
    expect(result.short).toBe(false);
  });

  it("올해 1줄과 이달 3줄이 있으면 올해 이달 이달 순으로 3줄을 낸다", () => {
    const result = pickFortuneSummary(["y1"].map(sentence), ["m1", "m2", "m3"].map(sentence));
    expect(texts(result.lines)).toEqual(["y1", "m1", "m2"]);
    expect(result.short).toBe(false);
  });

  it("올해 1줄만 있고 이달이 없으면 그 1줄만 내고 짧은 요약이다", () => {
    const result = pickFortuneSummary(["y1"].map(sentence), []);
    expect(texts(result.lines)).toEqual(["y1"]);
    expect(result.short).toBe(true);
  });

  it("올해도 이달도 없으면 빈 목록을 내고 짧은 요약이다", () => {
    const result = pickFortuneSummary([], []);
    expect(result.lines).toEqual([]);
    expect(result.short).toBe(true);
  });

  it("요약 줄 수 상수는 3이다", () => {
    expect(FORTUNE_SUMMARY_LINES).toBe(3);
  });
});
