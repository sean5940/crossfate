import { computeAll } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { AXES, EXPECTED_RULE_COUNT } from "../definitions";
import { crossRead } from "../index";
import { judge, sortByInterest } from "../verdict";
import type { AxisDef, AxisScore } from "../types";

const FIXED_NOW = new Date("2026-09-06T00:00:00+09:00");

const SAMPLE = {
  date: "1994-03-15",
  time: "07:20",
  lat: 37.5665,
  lon: 126.978,
  tzOffsetMinutes: 540,
};

function axis(participants: AxisDef["participants"]): AxisDef {
  return {
    id: "A1",
    domain: "A",
    label: "테스트 축",
    negative: "음",
    positive: "양",
    participants,
  };
}

function scores(...pairs: Array<[AxisScore["system"], AxisScore["score"]]>): AxisScore[] {
  // 판정 규칙은 근거를 보지 않는다. 아무 근거나 넣는다.
  return pairs.map(([system, score]) => ({
    system,
    score,
    basis: { key: "saju.yearGod", god: "비견" } as const,
  }));
}

describe("축 정의", () => {
  it("소축은 19개다", () => {
    expect(AXES).toHaveLength(19);
  });

  it("규칙 개수는 E2·E3 규칙 여섯을 뺀 64개다", () => {
    expect(EXPECTED_RULE_COUNT).toBe(64);
  });

  it("참여 4체계 소축이 13개, 3체계 소축이 4개, 참여 체계가 없는 소축이 2개다", () => {
    const four = AXES.filter((a) => a.participants.length === 4);
    const three = AXES.filter((a) => a.participants.length === 3);
    const none = AXES.filter((a) => a.participants.length === 0);
    expect(four).toHaveLength(13);
    expect(three.map((a) => a.id)).toEqual(["B4", "C2", "D4", "E1"]);
    expect(none.map((a) => a.id)).toEqual(["E2", "E3"]);
    expect(four.length + three.length + none.length).toBe(AXES.length);
  });

  it("서양 점성술은 시기 축에서 빠진다", () => {
    for (const id of ["E1", "B4"] as const) {
      const a = AXES.find((x) => x.id === id)!;
      expect(a.participants).not.toContain("western");
    }
  });

  it("수비학은 갈등 대응과 압박 내성에서 빠진다", () => {
    for (const id of ["C2", "D4"] as const) {
      const a = AXES.find((x) => x.id === id)!;
      expect(a.participants).not.toContain("numerology");
    }
  });

  it("축 아이디가 중복되지 않는다", () => {
    expect(new Set(AXES.map((a) => a.id)).size).toBe(AXES.length);
  });
});

describe("교차 판정 우선순위", () => {
  it("전부 0이면 판정하지 않는다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 0], ["thai", 0], ["western", 0], ["numerology", 0]));
    expect(v.kind).toBe("none");
    expect(v.direction).toBe(0);
  });

  it("부호가 전부 같으면 합의다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 2], ["thai", 1], ["western", 1], ["numerology", 2]));
    expect(v.kind).toBe("consensus");
    expect(v.direction).toBe(1);
    expect(v.dissenters).toEqual([]);
  });

  it("0은 부호 판정에서 빠지므로 합의를 깨지 않는다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 2], ["thai", 0], ["western", 1], ["numerology", 0]));
    expect(v.kind).toBe("consensus");
  });

  // 이 케이스가 우선순위를 못박은 이유다. 3 대 1이라 다수처럼 보이지만
  // 최대-최소 차이가 4라 갈림으로 판정해야 한다.
  it("소수가 강하게 반대하면 다수가 아니라 갈림이다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 2], ["thai", 2], ["western", 2], ["numerology", -2]));
    expect(v.kind).toBe("split");
    expect(v.direction).toBe(0);
    expect(v.dissenters).toEqual(["numerology"]);
  });

  it("반반으로 갈리면 갈림이다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 1], ["thai", 1], ["western", -1], ["numerology", -1]));
    expect(v.kind).toBe("split");
    expect(v.direction).toBe(0);
  });

  it("반대가 약하면 다수다", () => {
    const v = judge(axis(["saju", "thai", "western", "numerology"]),
      scores(["saju", 2], ["thai", 1], ["western", 1], ["numerology", -1]));
    expect(v.kind).toBe("majority");
    expect(v.direction).toBe(1);
    expect(v.dissenters).toEqual(["numerology"]);
  });

  it("음수 쪽으로 기운 다수도 방향이 잡힌다", () => {
    const v = judge(axis(["saju", "thai", "western"]),
      scores(["saju", -2], ["thai", -1], ["western", 1]));
    expect(v.kind).toBe("majority");
    expect(v.direction).toBe(-1);
  });

  it("갈림이 합의보다 앞에 온다", () => {
    const four = axis(["saju", "thai", "western", "numerology"]);
    const consensus = judge(four, scores(["saju", 1], ["thai", 1], ["western", 1], ["numerology", 1]));
    const split = judge(four, scores(["saju", 2], ["thai", 2], ["western", 2], ["numerology", -2]));
    const majority = judge(four, scores(["saju", 2], ["thai", 1], ["western", 1], ["numerology", -1]));

    const sorted = sortByInterest([consensus, majority, split]);
    expect(sorted.map((v) => v.kind)).toEqual(["split", "majority", "consensus"]);
  });
});

describe("실제 입력에 대한 교차 판정", () => {
  it("모든 축에 대해 판정이 나온다", () => {
    const cross = crossRead(computeAll(SAMPLE, FIXED_NOW));
    expect(cross.verdicts).toHaveLength(19);
  });

  it("각 축의 점수 개수가 발언권 매트릭스와 일치한다", () => {
    const cross = crossRead(computeAll(SAMPLE, FIXED_NOW));
    for (const v of cross.verdicts) {
      expect(v.scores).toHaveLength(v.axis.participants.length);
      expect(v.scores.map((s) => s.system)).toEqual(v.axis.participants);
    }
  });

  it("모든 점수에 근거가 붙는다", () => {
    const cross = crossRead(computeAll(SAMPLE, FIXED_NOW));
    for (const v of cross.verdicts) {
      for (const s of v.scores) {
        expect(s.basis.key, `${v.axis.id} ${s.system}`).toMatch(/^(saju|thai|western|numerology)\./);
      }
    }
  });

  it("점수는 -2에서 2 사이 정수다", () => {
    const cross = crossRead(computeAll(SAMPLE, FIXED_NOW));
    for (const v of cross.verdicts) {
      for (const s of v.scores) {
        expect(Number.isInteger(s.score)).toBe(true);
        expect(s.score).toBeGreaterThanOrEqual(-2);
        expect(s.score).toBeLessThanOrEqual(2);
      }
    }
  });

  it("같은 입력이면 같은 판정이 나온다", () => {
    const a = crossRead(computeAll(SAMPLE, FIXED_NOW));
    const b = crossRead(computeAll(SAMPLE, FIXED_NOW));
    expect(JSON.stringify(a.verdicts)).toBe(JSON.stringify(b.verdicts));
  });

  it("출생 시각이 없어도 판정이 무너지지 않는다", () => {
    const cross = crossRead(computeAll({ date: "1994-03-15" }, FIXED_NOW));
    expect(cross.verdicts).toHaveLength(19);
  });

  // 서로 다른 생일이 전부 같은 결과를 낸다면 규칙이 입력을 안 보는 것이다.
  it("생일이 다르면 판정도 달라진다", () => {
    const a = crossRead(computeAll({ date: "1994-03-15", time: "07:20" }, FIXED_NOW));
    const b = crossRead(computeAll({ date: "1978-11-02", time: "21:40" }, FIXED_NOW));
    expect(JSON.stringify(a.verdicts)).not.toBe(JSON.stringify(b.verdicts));
  });
});
