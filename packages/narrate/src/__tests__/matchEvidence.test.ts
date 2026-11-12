import { crossRead, type AxisId, type Basis } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { MATCH_AXES, matchRead } from "@crossfate/match";
import { describe, expect, it } from "vitest";

import { renderBasis } from "../evidence";
import { LOCALES } from "../locale";
import { axisNames } from "../names";

/*
 * 궁합 카드의 "어떻게 이런 판단이 나왔나요" 안에 나가는 근거 줄을 본다.
 * 점수 짝은 개인 소축 아이디(C4 같은 코드)로 들어오고, 화면에는 그 소축의
 * 이름으로 나가야 한다.
 */

type MatchPairsBasis = Extract<Basis, { key: "match.pairs" }>;

const NOW = new Date("2026-09-06T00:00:00+09:00");

const SAMPLES = [
  { date: "1994-03-15", time: "07:20" },
  { date: "1991-08-23", time: "19:05" },
  { date: "1978-11-02", time: "21:40" },
  { date: "1988-12-01" },
  { date: "2001-06-30", time: "03:15" },
];

const AXIS_ID = /\b[A-E][1-4]\b/;

// 다섯 명이 만드는 서로 다른 열 쌍의 궁합에서, 점수 짝을 담은 근거를 모두 모은다.
// 맥락형 축도 근거를 갖고 있으니 거르지 않는다.
const PAIR_BASES: MatchPairsBasis[] = (() => {
  const crosses = SAMPLES.map((s) => crossRead(computeAll(s, NOW)));
  const found: MatchPairsBasis[] = [];
  for (let i = 0; i < crosses.length; i++) {
    for (let j = i + 1; j < crosses.length; j++) {
      const reading = matchRead(crosses[i]!, crosses[j]!);
      for (const v of reading.verdicts) {
        for (const score of v.verdict.scores) {
          if (score.basis.key === "match.pairs") found.push(score.basis);
        }
      }
    }
  }
  return found;
})();

describe("궁합 근거 문장", () => {
  it("점수 짝 C4(-2, -1)·C1(0, 2)는 한국어로 '필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2'로 적힌다", () => {
    const basis: Basis = {
      key: "match.pairs",
      pairs: [
        { axis: "C4", a: -2, b: -1 },
        { axis: "C1", a: 0, b: 2 },
      ],
    };

    expect(renderBasis(basis, "ko")).toBe("필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2");
  });

  it("표본 열 쌍의 궁합 근거에는 궁합 축이 근거로 삼는 소축이 빠짐없이 들어 있다", () => {
    const passed = new Set(PAIR_BASES.flatMap((b) => b.pairs.map((p) => p.axis)));
    const sources = MATCH_AXES.flatMap((def) => def.sources);

    expect(sources.filter((id) => !passed.has(id))).toEqual([]);
  });

  it.each(LOCALES)(
    "%s: 궁합 근거의 점수 짝마다 그 언어의 항목 이름이 붙고 축 아이디는 나오지 않는다",
    (locale) => {
      for (const basis of PAIR_BASES) {
        const text = renderBasis(basis, locale);

        expect(text, text).not.toMatch(AXIS_ID);
        for (const pair of basis.pairs) {
          expect(text).toContain(axisNames(pair.axis as AxisId, locale).label);
        }
      }
    },
  );
});
