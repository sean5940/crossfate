import { describe, expect, it } from "vitest";

import { AXES, SUB_AXIS_IDS, TYPE_KEYS, domainAverage, typeKeyOf } from "../index";
import type { AxisId, AxisVerdict, DomainId, SubAxisId } from "../index";
import {
  CUT_GAIN_EPSILON,
  CUT_MIN_MINOR_SHARE,
  CUT_TIE_EPSILON,
  DOMAIN_SUB_AXES,
  ZERO_DOMAIN_CUTS,
  deriveDomainCuts,
  domainLetterShares,
  domainSideOf,
  domainValuesOf,
  effectiveTypeCount,
  medianOf,
  roundCut,
  timingLetterDirection,
  typeKeyFromSubAxes,
  type DomainCuts,
} from "../type-cuts";
import { TYPE_DOMAIN_CUTS } from "../type-cuts.generated";

const DOMAIN_IDS: readonly DomainId[] = ["A", "B", "C", "D", "E"];

/** 정하지 않은 소축은 0 인 소축 값 표. */
function subAxesWith(values: Partial<Record<SubAxisId, number>>): Record<SubAxisId, number> {
  return Object.fromEntries(SUB_AXIS_IDS.map((id) => [id, values[id] ?? 0])) as Record<SubAxisId, number>;
}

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

describe("domainSideOf", () => {
  const upper = { cut: 0.25, tieTo: "positive" } as const;
  const lower = { cut: 0.25, tieTo: "negative" } as const;

  it("가르는 값보다 크면 양, 작으면 음이고 받는 쪽은 결과에 끼어들지 않는다", () => {
    for (const cut of [upper, lower]) {
      expect(domainSideOf(0.26, cut)).toBe("positive");
      expect(domainSideOf(0.24, cut)).toBe("negative");
    }
  });

  it("차이가 1e-9 안이면 같은 값으로 보고 받는 쪽으로 보낸다", () => {
    expect(CUT_TIE_EPSILON).toBe(1e-9);
    for (const value of [0.25, 0.25 + 5e-10, 0.25 - 5e-10]) {
      expect(domainSideOf(value, upper)).toBe("positive");
      expect(domainSideOf(value, lower)).toBe("negative");
    }
    expect(domainSideOf(0.25 + 3e-9, lower)).toBe("positive");
    expect(domainSideOf(0.25 - 3e-9, upper)).toBe("negative");
  });

  it("차이가 정확히 1e-9 여도 같은 값이다", () => {
    expect(domainSideOf(1e-9, { cut: 0, tieTo: "negative" })).toBe("negative");
    expect(domainSideOf(-1e-9, { cut: 0, tieTo: "negative" })).toBe("negative");
  });

  it("옛 규칙(0, 양)은 허용 폭 없이 0 이상만 양이다", () => {
    expect(domainSideOf(0, ZERO_DOMAIN_CUTS.A)).toBe("positive");
    expect(domainSideOf(-0, ZERO_DOMAIN_CUTS.A)).toBe("positive");
    expect(domainSideOf(-1e-17, ZERO_DOMAIN_CUTS.A)).toBe("negative");
  });
});

describe("timingLetterDirection", () => {
  it("맞춘 소축이 모두 0 이상이면 평균이 가르는 값 밑이어도 늦은 쪽이다", () => {
    const subAxes = subAxesWith({ E1: 0.1, E2: -0.1, E3: 0 });
    expect(timingLetterDirection(subAxes, { cut: 0.5, tieTo: "negative" })).toBe("late");
  });

  it("맞춘 소축이 모두 0 미만이면 평균이 가르는 값 위여도 이른 쪽이다", () => {
    const subAxes = subAxesWith({ E1: -0.1, E2: 0.1, E3: -0.1 });
    expect(timingLetterDirection(subAxes, { cut: -0.5, tieTo: "positive" })).toBe("early");
  });

  it("부호가 섞이면 맞춘 평균을 가르는 값으로 가른다", () => {
    const subAxes = subAxesWith({ E1: 0.9, E2: 0.3, E3: 0 });
    expect(timingLetterDirection(subAxes, { cut: 0.1, tieTo: "positive" })).toBe("late");
    expect(timingLetterDirection(subAxes, { cut: 0.3, tieTo: "positive" })).toBe("early");
    expect(timingLetterDirection(subAxes, { cut: 0.2, tieTo: "positive" })).toBe("late");
    expect(timingLetterDirection(subAxes, { cut: 0.2, tieTo: "negative" })).toBe("early");
  });
});

describe("medianOf 와 roundCut", () => {
  it("홀수 개는 가운데 값이고 짝수 개는 가운데 둘의 평균이다", () => {
    expect(medianOf([3, 1, 2])).toBe(2);
    expect(medianOf([4, 1, 3, 2])).toBe(2.5);
    expect(medianOf([10, 9, -1])).toBe(9);
  });

  it("받은 배열의 순서를 바꾸지 않고 빈 목록은 던진다", () => {
    const values = [3, 1, 2];
    medianOf(values);
    expect(values).toEqual([3, 1, 2]);
    expect(() => medianOf([])).toThrow();
  });

  it("소수 열째 자리에서 반올림하고 -0 을 내지 않는다", () => {
    expect(roundCut(0.1 + 0.2)).toBe(0.3);
    expect(roundCut(0.12345678904)).toBe(0.123456789);
    expect(Object.is(roundCut(-1e-12), 0)).toBe(true);
  });
});

describe("domainValuesOf", () => {
  it("영역 묶음은 소축 정의의 영역과 순서까지 같다", () => {
    for (const domain of DOMAIN_IDS) {
      expect(DOMAIN_SUB_AXES[domain]).toEqual(AXES.filter((axis) => axis.domain === domain).map((axis) => axis.id));
    }
  });

  it("다섯 값이 domainAverage 와 같다", () => {
    const averages = Object.fromEntries(SUB_AXIS_IDS.map((id, index) => [id, ((index * 7) % 11) / 10 - 0.5]));
    const values = domainValuesOf(subAxesWith(averages));
    for (const domain of DOMAIN_IDS) {
      expect(values[domain], domain).toBe(domainAverage(verdictsWith(averages), domain));
    }
  });
});

describe("deriveDomainCuts 의 출발값", () => {
  // 한 영역의 값만 다른 표본이다. 나머지 영역의 작은 글자가 0 건이라 옮길 후보가 없다.
  const at = (n: number) => subAxesWith({ A1: n, A2: n, A3: n, A4: n });

  it("옮길 후보가 없으면 영역 값의 중앙값 그대로이고 비율이 같으면 양 쪽이 받는다", () => {
    const cuts = deriveDomainCuts([-3, -1, 1, 3].map(at));
    expect(cuts.A).toEqual({ cut: 0, tieTo: "positive" });
    expect(cuts.B).toEqual({ cut: 0, tieTo: "positive" });
  });

  it("중앙값에 몰린 표본은 작은 글자 비율이 절반에 가까워지는 쪽이 받는다", () => {
    // 중앙값 1 에 둘이 몰려 있다. 양이 받으면 3:2, 음이 받으면 1:4 다.
    expect(deriveDomainCuts([at(0), at(0), at(1), at(1), at(2)]).A).toEqual({ cut: 1, tieTo: "positive" });
    // 거꾸로 위쪽이 많으면 양이 받을 때 4:1, 음이 받을 때 2:3 이다.
    expect(deriveDomainCuts([at(0), at(1), at(1), at(2), at(2)]).A).toEqual({ cut: 1, tieTo: "negative" });
  });

  it("시기 영역의 받는 쪽은 소축 부호를 먼저 보는 규칙으로 센 비율로 고른다", () => {
    const allLate = subAxesWith({ E1: 0.2, E2: -0.2, E3: 0.2 });
    const mixed = subAxesWith({ E1: 0.9, E2: 0.3, E3: 0 });
    const allEarly = subAxesWith({ E1: -1, E2: 1, E3: -1 });
    // 셋의 값은 0.2·0.2·-1 이다. 음이 받아도 allLate 는 늦은 쪽에 남는다.
    const cuts = deriveDomainCuts([allLate, mixed, mixed, mixed, allEarly]);
    expect(cuts.E.cut).toBe(0.2);
    // 양이 받으면 이른 쪽 1/5, 음이 받으면 늦은 쪽 1/5 로 같아 양이다.
    expect(cuts.E.tieTo).toBe("positive");
    // 모두 늦은 쪽인 사람이 하나 더 있으면 음이 받을 때 늦은 쪽 2/6, 양이 받을 때 이른 쪽 1/6 이다.
    expect(deriveDomainCuts([allLate, allLate, mixed, mixed, mixed, allEarly]).E.tieTo).toBe("negative");
  });

  it("빈 표본은 던진다", () => {
    expect(() => deriveDomainCuts([])).toThrow();
  });
});

describe("deriveDomainCuts 의 옮기기", () => {
  /** A 는 0~19 로 고르고 나머지 넷은 7~16 번만 양 쪽인 스무 사람. */
  const sample = Array.from({ length: 20 }, (_, n) => {
    const rest = n >= 7 && n <= 16 ? 1 : -1;
    const values = Object.fromEntries(
      SUB_AXIS_IDS.map((id) => [id, id.startsWith("A") ? n : id === "E2" ? -rest : rest]),
    );
    return subAxesWith(values);
  });
  const effectiveWith = (cuts: DomainCuts) =>
    effectiveTypeCount(sample.map((subAxes) => typeKeyFromSubAxes(subAxes, cuts)));

  it("실효 유형 수가 늘면 중앙값에서 옮기되 작은 글자가 45% 밑인 자리로는 가지 않는다", () => {
    expect(CUT_MIN_MINOR_SHARE).toBe(0.45);
    expect(CUT_GAIN_EPSILON).toBe(1e-9);
    const cuts = deriveDomainCuts(sample);
    // 중앙값은 9.5 다. 10.5 는 11:9 이고 11.5 는 12:8 이라 더 고르게 나뉘어도 고르지 않는다.
    expect(cuts.A).toEqual({ cut: 10.5, tieTo: "positive" });
    const at = (cut: number) => effectiveWith({ ...cuts, A: { cut, tieTo: "positive" } });
    expect(at(10.5)).toBeGreaterThan(at(9.5));
    expect(at(11.5)).toBeGreaterThan(at(10.5));
  });

  it("늘지 않는 영역은 출발값에 남고 같은 표본이면 같은 값을 낸다", () => {
    const cuts = deriveDomainCuts(sample);
    for (const domain of ["B", "C", "D", "E"] as const) expect(cuts[domain]).toEqual({ cut: 0, tieTo: "positive" });
    expect(deriveDomainCuts(sample)).toEqual(cuts);
  });

  it("표본의 차례를 바꿔도 같은 값을 낸다", () => {
    expect(deriveDomainCuts([...sample].reverse())).toEqual(deriveDomainCuts(sample));
  });

  // 네 크기 모두 한 바퀴만 돌고 끝내면 더 늘릴 자리가 남는다.
  it.each([179, 263, 347, 359])("%i명 표본에서 끝난 뒤에는 어느 한 영역을 더 옮겨도 실효 유형 수가 늘지 않는다", (size) => {
    const powerOf = (n: number, times: number) =>
      Array.from({ length: times }).reduce<number>((value) => (value * n) % size, 1);
    /** A~D 는 저마다 0 부터 size - 1 까지를 다른 차례로 한 번씩 받는다. E 는 절반씩 갈려 움직이지 않는다. */
    const people = Array.from({ length: size }, (_, n) => {
      const valueOf: Record<string, number> = {
        A: n,
        B: powerOf(n + 1, 3),
        C: powerOf(n + 2, 5),
        D: powerOf(n + 3, 7),
        E: n % 2 === 0 ? 1 : -1,
      };
      return subAxesWith(
        Object.fromEntries(SUB_AXIS_IDS.map((id) => [id, valueOf[id.charAt(0)]! * (id === "E2" ? -1 : 1)])),
      );
    });
    const effectiveOf = (cuts: DomainCuts) =>
      effectiveTypeCount(people.map((subAxes) => typeKeyFromSubAxes(subAxes, cuts)));

    const cuts = deriveDomainCuts(people);
    const movable = ["A", "B", "C", "D"] as const;
    const median = (size - 1) / 2;
    expect(movable.filter((domain) => cuts[domain].cut !== median).length).toBeGreaterThanOrEqual(2);
    // 가르는 값이 k - 0.5 면 음 글자가 k 명이다. 두 글자 모두 45% 이상인 자리만 갈 수 있다.
    const fewest = Math.ceil(size * CUT_MIN_MINOR_SHARE);
    for (const domain of movable) {
      for (let cut = fewest - 0.5; cut <= size - fewest - 0.5; cut += 1) {
        const moved = effectiveOf({ ...cuts, [domain]: { cut, tieTo: "positive" } });
        expect(moved, `${domain} ${cut}`).toBeLessThanOrEqual(effectiveOf(cuts) + CUT_GAIN_EPSILON);
      }
    }
  });
});

describe("유형 키 분포", () => {
  it("고른 서른두 유형의 실효 유형 수는 32 이고 한 유형뿐이면 1 이다", () => {
    expect(effectiveTypeCount(TYPE_KEYS)).toBeCloseTo(32, 9);
    expect(effectiveTypeCount([TYPE_KEYS[0]!, TYPE_KEYS[0]!])).toBe(1);
  });

  it("실효 유형 수는 키의 차례를 바꿔도 끝자리까지 같다", () => {
    const keys = TYPE_KEYS.flatMap((key, index) => Array.from({ length: (index * index) % 13 }, () => key));
    const expected = effectiveTypeCount(keys);
    for (let shift = 1; shift < keys.length; shift += 1) {
      expect(effectiveTypeCount([...keys.slice(shift), ...keys.slice(0, shift)])).toBe(expected);
    }
  });

  it("영역마다 글자별 비율을 낸다", () => {
    const shares = domainLetterShares([
      "발산-순환-속전-확장-만기",
      "발산-축적-속전-확장-조기",
      "축적-축적-속전-심화-조기",
      "발산-축적-속전-심화-조기",
    ]);
    expect(shares).toEqual({
      A: { 발산: 0.75, 축적: 0.25 },
      B: { 순환: 0.25, 축적: 0.75 },
      C: { 속전: 1, 만전: 0 },
      D: { 확장: 0.5, 심화: 0.5 },
      E: { 만기: 0.25, 조기: 0.75 },
    });
  });
});

describe("typeKeyOf 의 가르는 값", () => {
  it("주지 않으면 생성 파일의 값을 쓴다", () => {
    const verdicts = verdictsWith({ A1: 0.4, B2: -0.4, C3: 0.2, D4: -0.2, E1: -0.3, E2: -0.1 });
    expect(typeKeyOf(verdicts)).toBe(typeKeyOf(verdicts, TYPE_DOMAIN_CUTS));
  });

  it("받은 값으로 영역마다 글자를 가른다", () => {
    const cuts: DomainCuts = {
      ...ZERO_DOMAIN_CUTS,
      A: { cut: 0.2, tieTo: "positive" },
      E: { cut: 0.2, tieTo: "positive" },
    };
    const verdicts = verdictsWith({ A1: 0.4, E1: 0.5, E3: -0.2 });
    expect(typeKeyOf(verdicts, ZERO_DOMAIN_CUTS)).toBe("발산-순환-속전-확장-만기");
    expect(typeKeyOf(verdicts, cuts)).toBe("축적-순환-속전-확장-조기");
  });
});
