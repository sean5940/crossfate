// @vitest-environment node
/** 옛 책의 규칙으로 손으로 푼 보기 아흔일곱 개다. 푼 사람은 이 엔진을 보지 않았다. */
import { describe, expect, it } from "vitest";

import { findSinsal, TWELVE, type PillarName, type SinsalId, type SinsalPillars, type Spot } from "..";
import type { Branch, Stem } from "../../saju/ganzhi";
import examples from "./hand-examples.json";

function pillarsOf(text: string): SinsalPillars {
  const [year, month, day, hour] = text.split(" ").map(([stem, branch]) => ({ stem: stem as Stem, branch: branch as Branch }));
  return { year: year!, month: month!, day: day!, hour: hour! };
}

const PILLAR_OF: Readonly<Record<string, PillarName>> = { 년: "year", 연: "year", 월: "month", 일: "day", 시: "hour" };

/** 「월지 오」, 「시간 정」, 「년지·일지 미」 를 자리로 읽는다. */
function spotsIn(text: string): string[] {
  return [...text.matchAll(/([년연월일시])(지|간)(?=[ ·])/g)].map(([, at, part]) => `${PILLAR_OF[at!]}.${part === "지" ? "branch" : "stem"}`).sort();
}

const listOf = (spots: readonly Spot[]) => [...new Set(spots.map(({ at, part }) => `${at}.${part}`))].sort();

/** 해와 날처럼 어느 쪽도 앞서지 않는 길로 찾는 이름이다. */
const EQUAL: readonly SinsalId[] = [...TWELVE, "goegang", "baekho"];

describe("손으로 푼 보기", () => {
  it("이름마다 셋이나 넷이고 모두 아흔일곱이다", () => {
    expect(examples).toHaveLength(97);
    expect(new Set(examples.map(({ id }) => id)).size).toBe(32);
  });

  it.each(examples.map((example) => [example.id, example.pillars, example.expected] as const))("%s %s: %s", (id, text, expected) => {
    const result = findSinsal(pillarsOf(text)).results[id as SinsalId];
    const answers = [...expected.matchAll(/있음|없음/g)].map(([word]) => (word === "있음" ? "yes" : "no"));
    if (/^(있음|없음)/.test(expected)) {
      expect(result.verdict).toBe(answers[0]);
      const spots = spotsIn(expected);
      if (spots.length > 0) expect(listOf(result.spots)).toEqual(spots);
      return;
    }
    // 나머지는 갈래마다 답이 다른 보기다.
    if (id === "hyeonchim") {
      expect([result.verdict, result.differs, ...result.ways.map(({ found }) => found.length)]).toEqual(["few", true, 1, 3]);
      return;
    }
    if (EQUAL.includes(id as SinsalId)) expect(result.verdict).toBe("split");
    else expect([result.verdict, result.differs]).toEqual([answers[0], true]);
    const spots = spotsIn(expected);
    if (spots.length > 0) expect(listOf(result.ways.flatMap(({ found }) => found))).toEqual(spots);
  });
});
