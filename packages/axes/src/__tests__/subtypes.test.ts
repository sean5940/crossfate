import { afterEach, describe, expect, it, vi } from "vitest";

import { SUB_AXIS_IDS, TYPE_KEYS, type SubAxisId } from "../keys";
import {
  SUBTYPE_AXIS_EXCLUDED,
  SUBTYPE_SPEC,
  SUBTYPES_PER_TYPE,
  chooseSubtypeRule,
  isDividedType,
  subtypeCountOf,
  subtypeOf,
  type SubtypeRule,
} from "../subtypes";

/** 사람마다 정한 소축 값으로 만든 목록. 정하지 않은 소축은 모두 0 이라 값이 하나뿐인 소축이 된다. */
function people(rows: Partial<Record<SubAxisId, number>>[]): Record<SubAxisId, number>[] {
  return rows.map((row) =>
    Object.fromEntries(SUB_AXIS_IDS.map((axis) => [axis, row[axis] ?? 0])) as Record<SubAxisId, number>,
  );
}

/** 지금 표에는 null 칸이 없다. null 갈래를 보려고 표에서 이 세 칸만 null 로 바꿔 끼운다. */
const NULLED = ["축적-순환-속전-심화-만기", "축적-축적-속전-심화-만기", "축적-축적-속전-심화-조기"];

/** `NULLED` 칸을 null 로 바꾼 표를 읽은 `subtypes` 모듈이다. */
async function subtypesWithNulls() {
  vi.resetModules();
  vi.doMock("../subtypes.generated", () => ({
    SUBTYPE_SPEC: { ...SUBTYPE_SPEC, ...Object.fromEntries(NULLED.map((typeKey) => [typeKey, null])) },
  }));
  return import("../subtypes");
}

afterEach(() => {
  vi.doUnmock("../subtypes.generated");
  vi.resetModules();
});

/** 표 칸이 null 이 아닌 유형 키와 규칙의 쌍이다. */
const DIVIDED_ENTRIES: [string, SubtypeRule][] = Object.entries(SUBTYPE_SPEC).flatMap(([typeKey, rule]) =>
  rule === null ? [] : [[typeKey, rule] as [string, SubtypeRule]],
);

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

  it("소축 순서가 뒤인 소축이 같은 점수여도 앞 소축이 이기고 뒤 소축은 점수가 더 클 때만 이긴다", () => {
    // B1 과 D4 가 둘 다 2명 대 2명이고 A1 은 모두 같다. 앞 소축 B1 을 고른다.
    const tie = chooseSubtypeRule(
      people([{ B1: 0, D4: 0 }, { B1: 0, D4: 0 }, { B1: 1, D4: 1 }, { B1: 1, D4: 1 }]),
    );
    expect(tie?.rule.axis).toBe("B1");

    // D4 는 2명 대 2명(점수 2), B1 은 1명 대 3명(점수 1)이라 뒤 소축 D4 가 이긴다.
    const later = chooseSubtypeRule(
      people([{ B1: 0, D4: 0 }, { B1: 1, D4: 0 }, { B1: 1, D4: 1 }, { B1: 1, D4: 1 }]),
    );
    expect(later).toEqual({ rule: { axis: "D4", cut: 1 }, score: 2 });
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

  it("가르는 소축 값이 자르는 값과 같으면 세부형 2 다", () => {
    for (const [typeKey, rule] of DIVIDED_ENTRIES) {
      const result = subtypeOf({ subAxes: people([{ [rule.axis]: rule.cut }])[0]!, typeKey });

      expect(result, typeKey).toEqual({ typeKey, n: 2, axis: rule.axis });
    }
  });

  it("가르는 소축 값이 자르는 값보다 조금이라도 작으면 세부형 1 이다", () => {
    for (const [typeKey, rule] of DIVIDED_ENTRIES) {
      const result = subtypeOf({ subAxes: people([{ [rule.axis]: rule.cut - 1e-9 }])[0]!, typeKey });

      expect(result, typeKey).toEqual({ typeKey, n: 1, axis: rule.axis });
    }
  });

  it("표 칸이 null 인 대유형은 소축 값이 무엇이든 세부형 1 이고 가르는 소축이 null 이다", async () => {
    const { subtypeOf } = await subtypesWithNulls();
    for (const typeKey of NULLED) {
      for (const value of [-2, 0, 0.5, 3]) {
        const subAxes = Object.fromEntries(SUB_AXIS_IDS.map((axis) => [axis, value])) as Record<SubAxisId, number>;

        expect(subtypeOf({ subAxes, typeKey }), `${typeKey} ${value}`).toEqual({ typeKey, n: 1, axis: null });
      }
    }
  });
});

describe("isDividedType 와 subtypeCountOf", () => {
  it("표 칸이 null 인 대유형은 나눌 수 없고 세부형이 하나다", async () => {
    const { SUBTYPE_SPEC, isDividedType, subtypeCountOf } = await subtypesWithNulls();
    for (const typeKey of NULLED) {
      expect(SUBTYPE_SPEC[typeKey], typeKey).toBeNull();
      expect(isDividedType(typeKey), typeKey).toBe(false);
      expect(subtypeCountOf(typeKey), typeKey).toBe(1);
    }
    expect(TYPE_KEYS.filter((typeKey) => isDividedType(typeKey))).toHaveLength(29);
  });

  it("대유형 32개는 모두 나눌 수 있고 세부형이 둘이다", () => {
    expect(DIVIDED_ENTRIES).toHaveLength(32);
    for (const [typeKey] of DIVIDED_ENTRIES) {
      expect(isDividedType(typeKey), typeKey).toBe(true);
      expect(subtypeCountOf(typeKey), typeKey).toBe(SUBTYPES_PER_TYPE);
    }
  });

  it("세부형 수를 유형 키 32개에 걸쳐 더하면 64다", () => {
    expect(TYPE_KEYS.reduce((sum, typeKey) => sum + subtypeCountOf(typeKey), 0)).toBe(64);
  });
});

describe("SUBTYPE_SPEC", () => {
  it("표의 유형 키가 유형 키 32개와 정확히 같다", () => {
    expect(Object.keys(SUBTYPE_SPEC).sort()).toEqual([...TYPE_KEYS].sort());
  });

  it("표 칸이 null 인 유형 키가 없다", () => {
    const nulls = Object.entries(SUBTYPE_SPEC)
      .filter(([, rule]) => rule === null)
      .map(([typeKey]) => typeKey);

    expect(nulls).toEqual([]);
  });

  it("가르는 소축에 시기 소축 E2 와 E3 가 없다", () => {
    const axes = DIVIDED_ENTRIES.map(([, rule]) => rule.axis);

    expect(axes.filter((axis) => SUBTYPE_AXIS_EXCLUDED.includes(axis))).toEqual([]);
  });

  it("가르는 소축이 모두 소축 목록 안에 있다", () => {
    expect(DIVIDED_ENTRIES.filter(([, rule]) => !SUB_AXIS_IDS.includes(rule.axis))).toEqual([]);
  });

  it("자르는 값이 모두 유한한 수다", () => {
    const cuts = DIVIDED_ENTRIES.map(([, rule]) => rule.cut);

    expect(cuts.filter((cut) => !Number.isFinite(cut))).toEqual([]);
  });
});
