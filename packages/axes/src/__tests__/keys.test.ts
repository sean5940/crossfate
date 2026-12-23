import { describe, expect, it } from "vitest";

import { AXES } from "../definitions";
import { SUB_AXIS_IDS, TYPE_KEYS, domainAverage, typeKeyOf } from "../keys";
import { ZERO_DOMAIN_CUTS } from "../type-cuts";
import { TYPE_DOMAIN_CUTS } from "../type-cuts.generated";
import type { AxisId, AxisVerdict } from "../types";

/** 소축마다 평균을 정해 만든 verdict 목록. 정하지 않은 축의 평균은 0 이다. */
function verdictsWith(averages: Partial<Record<AxisId, number>>): AxisVerdict[] {
  return AXES.map((axis) => ({
    axis,
    scores: [],
    kind: "none",
    direction: 0,
    average: averages[axis.id] ?? 0,
    dissenters: [],
  }));
}

// 다섯 칸 각각에 들어갈 수 있는 두 값. 칸 순서는 성향·재물·관계·일·시기다.
const ALLOWED_PARTS: readonly (readonly string[])[] = [
  ["발산", "축적"],
  ["순환", "축적"],
  ["속전", "만전"],
  ["확장", "심화"],
  ["만기", "조기"],
];

describe("소축 id 목록", () => {
  it("소축 정의에서 뽑은 19개와 순서까지 같다", () => {
    expect(SUB_AXIS_IDS).toHaveLength(19);
    expect(SUB_AXIS_IDS).toEqual(AXES.map((axis) => axis.id));
  });
});

describe("유형 키 목록", () => {
  it("서른두 개이고 서로 겹치지 않는다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    expect(new Set(TYPE_KEYS).size).toBe(32);
  });

  it("모든 키가 '-' 로 이은 다섯 방향이고 각 칸에 허용된 값만 쓴다", () => {
    for (const key of TYPE_KEYS) {
      const parts = key.split("-");
      expect(parts, key).toHaveLength(5);
      parts.forEach((part, index) => {
        expect(ALLOWED_PARTS[index], key).toContain(part);
      });
    }
  });
});

describe("0 에서 가르는 typeKeyOf", () => {
  const keyOf = (averages: Partial<Record<AxisId, number>>) => typeKeyOf(verdictsWith(averages), ZERO_DOMAIN_CUTS);

  it("모든 영역 평균이 정확히 0 이면 양수 쪽 다섯 방향이다", () => {
    expect(keyOf({})).toBe("발산-순환-속전-확장-만기");
  });

  it("모든 영역 평균이 음수이면 음수 쪽 다섯 방향이다", () => {
    const allNegative = Object.fromEntries(AXES.map((axis) => [axis.id, -1])) as Partial<Record<AxisId, number>>;

    expect(keyOf(allNegative)).toBe("축적-축적-만전-심화-조기");
  });

  it("한 영역의 평균만 음수로 만들면 그 영역의 칸만 음수 쪽이고 칸 순서는 성향·재물·관계·일·시기다", () => {
    const keys = [keyOf({ A1: -1 }), keyOf({ B1: -1 }), keyOf({ C1: -1 }), keyOf({ D1: -1 }), keyOf({ E1: -1 })];

    expect(keys).toEqual([
      "축적-순환-속전-확장-만기",
      "발산-축적-속전-확장-만기",
      "발산-순환-만전-확장-만기",
      "발산-순환-속전-심화-만기",
      "발산-순환-속전-확장-조기",
    ]);
  });

  it("영역 안에서 양수와 음수가 정확히 상쇄되면 양수 쪽이다", () => {
    expect(keyOf({ E1: 1, E2: -1 })).toBe("발산-순환-속전-확장-만기");
  });

  it("시기 영역은 E2 의 부호를 뒤집어 늦은 쪽에 맞춘 뒤 평균을 낸다", () => {
    expect(keyOf({ E2: 1.5 })).toBe("발산-순환-속전-확장-조기");
    expect(keyOf({ E2: -1.5 })).toBe("발산-순환-속전-확장-만기");
    expect(keyOf({ E1: 0.3, E2: 0.9, E3: 0.3 })).toBe("발산-순환-속전-확장-조기");
    expect(keyOf({ E2: -1.5, E3: -1.5 })).toBe("발산-순환-속전-확장-만기");
  });

  it("시기 영역 평균은 맞춘 값이고 다른 영역은 원값의 평균이다", () => {
    const verdicts = verdictsWith({ D1: 0.6, E1: 0.3, E2: 0.9, E3: 0.3 });
    const d = AXES.filter((axis) => axis.domain === "D").length;
    expect(domainAverage(verdicts, "E")).toBeCloseTo(-0.1, 12);
    expect(domainAverage(verdicts, "D")).toBeCloseTo(0.6 / d, 12);
    expect(domainAverage([], "E")).toBe(0);
  });

  it("어떤 영역 평균 조합도 유형 키 서른두 개 안에 든다", () => {
    const sides = [1, -1];
    const seen = new Set<string>();
    for (const a of sides) for (const b of sides) for (const c of sides) for (const d of sides) for (const e of sides) {
      seen.add(keyOf({ A1: a, B1: b, C1: c, D1: d, E1: e }));
    }

    expect([...seen].sort()).toEqual([...TYPE_KEYS].sort());
  });
});

describe("기본 가르는 값의 typeKeyOf", () => {
  const D_AXES = ["D1", "D2", "D3", "D4"] as const;
  /** 영역 A~D 의 평균이 `offset` 만큼 가르는 값에서 떨어진 verdict 목록. */
  const around = (offset: number) => {
    const at = (domain: "A" | "B" | "C" | "D") => TYPE_DOMAIN_CUTS[domain].cut + offset;
    return verdictsWith(
      Object.fromEntries(
        (["A", "B", "C", "D"] as const).flatMap((domain) =>
          D_AXES.map((id) => [id.replace("D", domain), at(domain)]),
        ),
      ) as Partial<Record<AxisId, number>>,
    );
  };

  it("영역 평균이 가르는 값의 어느 쪽인지로 성향·재물·관계·일의 글자를 정한다", () => {
    expect(typeKeyOf(around(0.01))).toMatch(/^발산-순환-속전-확장-/);
    expect(typeKeyOf(around(-0.01))).toMatch(/^축적-축적-만전-심화-/);
  });

  it("성향·재물·관계·일은 0 보다 큰 값에서 갈라 평균 0 이 음 글자를 받는다", () => {
    for (const domain of ["A", "B", "C", "D"] as const) expect(TYPE_DOMAIN_CUTS[domain].cut, domain).toBeGreaterThan(0);
    expect(typeKeyOf(verdictsWith({}))).toBe("축적-축적-만전-심화-만기");
  });

  it("맞춘 시기 소축이 한쪽으로 모이면 가르는 값과 상관없이 그 쪽 글자다", () => {
    expect(typeKeyOf(verdictsWith({ E1: -0.01, E2: 0.01, E3: -0.01 }))).toMatch(/-조기$/);
    expect(typeKeyOf(verdictsWith({ E1: 0.01, E2: -0.01, E3: 0.01 }))).toMatch(/-만기$/);
  });
});
