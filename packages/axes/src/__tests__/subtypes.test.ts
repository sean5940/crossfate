import { describe, expect, it } from "vitest";

import { SUB_AXIS_IDS, type SubAxisId } from "../keys";
import { chooseSubtypeRule, subtypeOf } from "../subtypes";

/** 사람마다 정한 소축 값으로 만든 목록. 정하지 않은 소축은 모두 0 이라 값이 하나뿐인 소축이 된다. */
function people(rows: Partial<Record<SubAxisId, number>>[]): Record<SubAxisId, number>[] {
  return rows.map((row) =>
    Object.fromEntries(SUB_AXIS_IDS.map((axis) => [axis, row[axis] ?? 0])) as Record<SubAxisId, number>,
  );
}

describe("chooseSubtypeRule", () => {
  it("한 소축에서 두 후보의 인원 차이가 같으면 작은 값을 자르는 값으로 고른다", () => {
    // 값 1 이면 아래 1명·위 3명, 값 2 면 아래 3명·위 1명으로 차이가 둘 다 2 다
    const result = chooseSubtypeRule(people([{ A1: 0 }, { A1: 1 }, { A1: 1 }, { A1: 2 }]));

    expect(result).toEqual({ rule: { axis: "A1", cut: 1 }, score: 1 });
  });

  it("한 소축에서 인원 차이가 가장 작은 값을 자르는 값으로 고른다", () => {
    // 값 1 은 1명 대 4명, 값 2 는 2명 대 3명이다
    const result = chooseSubtypeRule(people([{ A1: 0 }, { A1: 1 }, { A1: 2 }, { A1: 2 }, { A1: 2 }]));

    expect(result).toEqual({ rule: { axis: "A1", cut: 2 }, score: 2 });
  });

  it("정확히 반으로 갈리는 값은 점수가 인원의 절반이다", () => {
    const result = chooseSubtypeRule(people([{ B2: 0 }, { B2: 0 }, { B2: 1 }, { B2: 1 }]));

    expect(result).toEqual({ rule: { axis: "B2", cut: 1 }, score: 2 });
  });

  it("두 소축의 점수가 같으면 SUB_AXIS_IDS 에서 앞의 소축을 고른다", () => {
    const result = chooseSubtypeRule(
      people([{ A1: 0, B1: 0 }, { A1: 0, B1: 0 }, { A1: 1, B1: 1 }, { A1: 1, B1: 1 }]),
    );

    expect(result?.rule.axis).toBe("A1");
  });

  it("점수가 더 큰 소축이 뒤에 있어도 그 소축을 고른다", () => {
    // A1 은 1명 대 3명(점수 1), B1 은 2명 대 2명(점수 2)이다
    const result = chooseSubtypeRule(
      people([{ A1: 0, B1: 0 }, { A1: 1, B1: 0 }, { A1: 1, B1: 1 }, { A1: 1, B1: 1 }]),
    );

    expect(result).toEqual({ rule: { axis: "B1", cut: 1 }, score: 2 });
  });

  it("값이 하나뿐인 소축은 건너뛰고 값이 갈리는 소축을 고른다", () => {
    // A1 은 모두 같은 값이고 D4 만 갈린다
    const result = chooseSubtypeRule(people([{ A1: 1, D4: 0 }, { A1: 1, D4: 0 }, { A1: 1, D4: 2 }]));

    expect(result).toEqual({ rule: { axis: "D4", cut: 2 }, score: 1 });
  });

  it("시기 소축 E2 와 E3 는 점수가 가장 커도 고르지 않는다", () => {
    // E2·E3 는 2명 대 2명(점수 2), A1 은 1명 대 3명(점수 1)이다
    const result = chooseSubtypeRule(
      people([
        { E2: 0, E3: 0, A1: 0 },
        { E2: 0, E3: 0, A1: 1 },
        { E2: 1, E3: 1, A1: 1 },
        { E2: 1, E3: 1, A1: 1 },
      ]),
    );

    expect(result?.rule.axis).toBe("A1");
  });

  it("모든 소축의 값이 같으면 null 이다", () => {
    expect(chooseSubtypeRule(people([{ A1: 1 }, { A1: 1 }, { A1: 1 }]))).toBeNull();
  });

  it("E2 와 E3 만 갈리는 표본이면 null 이다", () => {
    expect(chooseSubtypeRule(people([{ E2: 0, E3: 1 }, { E2: 1, E3: 0 }]))).toBeNull();
  });

  it("한 명이거나 빈 목록이면 null 이다", () => {
    expect(chooseSubtypeRule(people([{ A1: 2 }]))).toBeNull();
    expect(chooseSubtypeRule([])).toBeNull();
  });
});

describe("subtypeOf", () => {
  it("표에 없는 유형 키를 받으면 던진다", () => {
    const axes = { subAxes: people([{}])[0]!, typeKey: "없는-유형" };

    expect(() => subtypeOf(axes)).toThrow("없는-유형");
  });
});
