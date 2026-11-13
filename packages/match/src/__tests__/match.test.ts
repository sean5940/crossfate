import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { MATCH_AXES, matchRead } from "../index";

const FIXED_NOW = new Date("2026-09-06T00:00:00+09:00");

const A = { date: "1994-03-15", time: "07:20", lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };
const B = { date: "1991-08-23", time: "19:05", lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };

function read(input: typeof A) {
  return crossRead(computeAll(input, FIXED_NOW));
}

describe("궁합 축 정의", () => {
  it("궁합 축은 6개다", () => {
    expect(MATCH_AXES).toHaveLength(6);
  });

  it("상보형은 기질 결합 하나뿐이다", () => {
    const complementary = MATCH_AXES.filter((m) => m.kind === "complementary");
    expect(complementary).toHaveLength(1);
    expect(complementary[0]!.id).toBe("M1");
  });

  it("돈 가치관은 수렴형이다", () => {
    expect(MATCH_AXES.find((m) => m.id === "M5")!.kind).toBe("convergent");
  });

  it("성장 궤도만 맥락형이라 점수를 매기지 않는다", () => {
    const r = matchRead(read(A), read(B));
    const contextual = r.verdicts.filter((v) => !v.scored);
    expect(contextual).toHaveLength(1);
    expect(contextual[0]!.def.id).toBe("M6");
  });
});

describe("수렴형과 상보형이 반대로 계산된다", () => {
  it("자기 자신과의 궁합은 수렴형에서 최고점이 나온다", () => {
    const self = read(A);
    const r = matchRead(self, self);

    const convergent = r.verdicts.filter(
      (v) => v.def.kind === "convergent",
    );
    for (const v of convergent) {
      // 차이가 0이므로 모든 체계가 +2를 낸다.
      for (const s of v.verdict.scores) {
        expect(s.score).toBe(2);
      }
    }
  });

  it("자기 자신과의 궁합은 상보형에서 최저점이 나온다", () => {
    const self = read(A);
    const r = matchRead(self, self);

    const m1 = r.verdicts.find((v) => v.def.id === "M1")!;
    // 똑같은 기질이면 보완이 되지 않는다.
    for (const s of m1.verdict.scores) {
      expect(s.score).toBe(-2);
    }
  });
});

describe("실제 두 사람의 궁합", () => {
  it("여섯 축 모두 판정이 나온다", () => {
    const r = matchRead(read(A), read(B));
    expect(r.verdicts).toHaveLength(6);
  });

  it("모든 점수에 근거가 붙는다", () => {
    const r = matchRead(read(A), read(B));
    for (const v of r.verdicts) {
      for (const s of v.verdict.scores) {
        expect(s.basis.key).toBe("match.pairs");
        if (s.basis.key === "match.pairs") expect(s.basis.pairs.length).toBeGreaterThan(0);
      }
    }
  });

  it("순서를 바꿔도 결과가 같다", () => {
    const ab = matchRead(read(A), read(B));
    const ba = matchRead(read(B), read(A));
    // 궁합은 차이의 절댓값만 보므로 대칭이어야 한다.
    expect(ab.overall).toBe(ba.overall);
  });

  it("같은 입력이면 같은 결과가 나온다", () => {
    const x = matchRead(read(A), read(B));
    const y = matchRead(read(A), read(B));
    expect(JSON.stringify(x)).toBe(JSON.stringify(y));
  });

  it("종합 점수는 -2에서 2 사이다", () => {
    const r = matchRead(read(A), read(B));
    expect(r.overall).toBeGreaterThanOrEqual(-2);
    expect(r.overall).toBeLessThanOrEqual(2);
  });
});
