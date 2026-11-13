import { describe, expect, it } from "vitest";

import type { TenGod } from "@crossfate/engines";

import {
  computeTimingIndicators,
  lifeCyclesOf,
  luckPillarScore,
  luckStartBandOf,
  timingIndicatorsFromReadings,
  type TimingIndicators,
} from "../timing/indicators";
import { judgeE2, judgeE2With, judgeE3, judgeE3With, timingScore } from "../timing/judge";

/** 지표를 만드는 데 필요한 칸만 채운 체계 읽기다. */
function readingsOf(
  lifeCycles: [number, number, number],
  luck: { gods: TenGod[]; direction: "forward" | "backward"; startAge: number } | null,
) {
  return {
    saju: {
      raw: {
        luckDirection: luck?.direction ?? null,
        luck: luck
          ? luck.gods.map((tenGod, index) => ({
              fromAge: luck.startAge + index * 10,
              toAge: luck.startAge + index * 10 + 9,
              pillar: { stem: "갑", branch: "자" },
              tenGod,
            }))
          : null,
      },
    },
    numerology: { raw: { lifeCycles } },
  } as unknown as Parameters<typeof timingIndicatorsFromReadings>[0];
}

const NEUTRAL_GODS: TenGod[] = Array.from({ length: 8 }, () => "겁재");

/** 성별 없음 지표. 생애 주기 수만으로 만든다. */
const withoutGender = (lifeCycles: [number, number, number]) =>
  timingIndicatorsFromReadings(readingsOf(lifeCycles, null));

describe("대운 시작 나이 구간", () => {
  it("나이 0·3 은 early, 4·6 은 mid, 7·10 은 late 로 나뉜다", () => {
    expect([0, 3, 4, 6, 7, 10].map(luckStartBandOf)).toEqual(["early", "early", "mid", "mid", "late", "late"]);
  });
});

describe("생애 주기 수", () => {
  it("생년월일 문자열을 풀어 생월·생일·생년을 한 자리로 줄인다", () => {
    expect(lifeCyclesOf("1990-05-17")).toEqual([5, 8, 1]);
    expect(lifeCyclesOf("1999-12-31")).toEqual([3, 4, 1]);
  });
});

describe("대운 기둥 점수", () => {
  it("오르는 십신 다섯은 2점, 지키는 십신 셋은 -2점, 그 밖은 0점이다", () => {
    const rising: TenGod[] = ["정재", "편재", "식신", "상관", "비견"];
    const holding: TenGod[] = ["정인", "편인", "정관"];
    const other: TenGod[] = ["겁재", "편관"];

    expect(rising.map(luckPillarScore)).toEqual([2, 2, 2, 2, 2]);
    expect(holding.map(luckPillarScore)).toEqual([-2, -2, -2]);
    expect(other.map(luckPillarScore)).toEqual([0, 0]);
  });
});

describe("체계 읽기에서 만든 지표", () => {
  it("점수가 같은 대운이 여럿이면 좋은 대운 순번은 앞 순번이고 개수는 0 초과인 대운 수다", () => {
    const gods: TenGod[] = ["겁재", "비견", "정인", "식신", "비견", "겁재", "정관", "겁재"];

    const { saju } = timingIndicatorsFromReadings(readingsOf([1, 1, 1], { gods, direction: "forward", startAge: 3 }));

    expect(saju?.pillarScores).toEqual([0, 2, -2, 2, 2, 0, -2, 0]);
    expect(saju?.goodLuckIndex).toBe(1);
    expect(saju?.goodLuckCount).toBe(3);
  });

  it("대운 점수가 0 이하뿐이면 개수는 0 이고 순번은 가장 큰 값의 첫 순번이다", () => {
    const gods: TenGod[] = ["정인", "겁재", "정관", "편관", "정인", "정관", "편인", "정인"];

    const { saju } = timingIndicatorsFromReadings(readingsOf([1, 1, 1], { gods, direction: "backward", startAge: 3 }));

    expect(saju?.goodLuckCount).toBe(0);
    expect(saju?.goodLuckIndex).toBe(1);
  });

  it("생애 주기 수가 같으면 가장 센 주기는 앞 순번이다", () => {
    expect([[9, 9, 1], [1, 9, 9], [1, 1, 9], [4, 4, 4]].map(([a, b, c]) => withoutGender([a!, b!, c!]).peakCycle)).toEqual([
      0, 1, 2, 0,
    ]);
  });

  it("성별이 없어 대운이 없으면 사주 지표는 null 이다", () => {
    expect(withoutGender([5, 8, 1]).saju).toBeNull();
  });

  it("대운 시작 나이는 첫 대운의 시작 나이고 구간은 그 나이로 정해진다", () => {
    const { saju } = timingIndicatorsFromReadings(
      readingsOf([1, 1, 1], { gods: NEUTRAL_GODS, direction: "forward", startAge: 4 }),
    );

    expect(saju?.luckStartAge).toBe(4);
    expect(saju?.luckStartBand).toBe("mid");
  });
});

describe("출생 입력에서 만든 지표", () => {
  it("성별을 넣으면 출생 시각이 없어도 사주 지표가 있고 키가 정해진 여섯 개다", () => {
    const indicators = computeTimingIndicators({ date: "1990-05-17", gender: "female" });

    expect(Object.keys(indicators).sort()).toEqual(["lifeCycles", "peakCycle", "saju"]);
    expect(Object.keys(indicators.saju ?? {}).sort()).toEqual([
      "goodLuckCount",
      "goodLuckIndex",
      "luckDirection",
      "luckStartAge",
      "luckStartBand",
      "pillarScores",
    ]);
    expect(indicators.saju?.pillarScores).toHaveLength(8);
  });

  it("성별을 넣지 않으면 사주 지표가 null 이고 생애 주기 수가 생년월일 그대로다", () => {
    const indicators = computeTimingIndicators({ date: "1990-05-17", time: "09:30" });

    expect(indicators.saju).toBeNull();
    expect(indicators.lifeCycles).toEqual(lifeCyclesOf("1990-05-17"));
    expect(indicators.peakCycle).toBe(1);
  });

  it("판정 함수와 지표 함수는 인자를 하나만 받는다", () => {
    expect([judgeE2.length, judgeE3.length, computeTimingIndicators.length]).toEqual([1, 1, 1]);
  });
});

describe("시기 점수", () => {
  it("가장 이른 지표는 0.75 x 2/80, 가장 늦은 지표는 0.75 x 78/80 + 0.25 이다", () => {
    const early = timingIndicatorsFromReadings(
      readingsOf([9, 1, 1], { gods: ["비견", ...NEUTRAL_GODS.slice(1)], direction: "forward", startAge: 1 }),
    );
    const late = timingIndicatorsFromReadings(
      readingsOf([1, 1, 9], { gods: [...NEUTRAL_GODS.slice(1), "비견"], direction: "forward", startAge: 9 }),
    );

    expect(timingScore(early)).toBeCloseTo(0.01875, 12);
    expect(timingScore(late)).toBeCloseTo(0.98125, 12);
  });

  it("성별이 없으면 가장 센 주기 순번을 2 로 나눈 값이다", () => {
    expect([[9, 1, 1], [1, 9, 1], [1, 1, 9]].map(([a, b, c]) => timingScore(withoutGender([a!, b!, c!])))).toEqual([
      0, 0.5, 1,
    ]);
  });
});

describe("E2 판정", () => {
  const PARAMS = { scale: 1, cuts: [0.3, 0.7] as const };

  it("성별이 없으면 척도 1 에서 가장 센 주기 0·1·2 의 원값이 2·0·-2 이고 구간이 early·mid·late 다", () => {
    const judged = [[9, 1, 1], [1, 9, 1], [1, 1, 9]].map(([a, b, c]) =>
      judgeE2With(withoutGender([a!, b!, c!]), PARAMS),
    );

    expect(judged.map((j) => j.value)).toEqual([2, 0, -2]);
    expect(judged.map((j) => j.band)).toEqual(["early", "mid", "late"]);
  });

  it("척도가 1 을 넘어도 원값은 -2 에서 2 사이로 잘린다", () => {
    const big = { scale: 1.5, cuts: [0.3, 0.7] as const };

    expect(judgeE2With(withoutGender([9, 1, 1]), big).value).toBe(2);
    expect(judgeE2With(withoutGender([1, 1, 9]), big).value).toBe(-2);
  });

  it("성별이 있으면 시기 점수가 경계와 같을 때 위 구간이고 경계보다 작으면 아래 구간이다", () => {
    const indicators = timingIndicatorsFromReadings(
      readingsOf([9, 1, 1], { gods: ["비견", ...NEUTRAL_GODS.slice(1)], direction: "forward", startAge: 5 }),
    );
    const s = timingScore(indicators);

    expect(judgeE2With(indicators, { scale: 1, cuts: [s, 1] }).band).toBe("mid");
    expect(judgeE2With(indicators, { scale: 1, cuts: [s + 0.001, 1] }).band).toBe("early");
    expect(judgeE2With(indicators, { scale: 1, cuts: [0, s] }).band).toBe("late");
    expect(judgeE2With(indicators, { scale: 1, cuts: [0, s + 0.001] }).band).toBe("mid");
  });

  it("성별이 있으면 근거에 대운 구간·순역행·좋은 대운 순번과 개수·생애 주기 수가 담긴다", () => {
    const indicators = timingIndicatorsFromReadings(
      readingsOf([5, 8, 1], { gods: ["식신", ...NEUTRAL_GODS.slice(1)], direction: "backward", startAge: 7 }),
    );

    expect(judgeE2With(indicators, PARAMS).basis).toEqual({
      luckStartBand: "late",
      luckDirection: "backward",
      goodLuckIndex: 0,
      goodLuckCount: 1,
      lifeCycles: [5, 8, 1],
    });
  });

  it("성별이 없으면 근거는 생애 주기 수 하나다", () => {
    expect(Object.keys(judgeE2With(withoutGender([5, 8, 1]), PARAMS).basis)).toEqual(["lifeCycles"]);
  });
});

describe("E3 판정", () => {
  it("성별이 없으면 첫 주기와 셋째 주기 차이를 4 로 나눈 값에 척도를 곱하고 -2 에서 2 로 자른다", () => {
    const at = (lifeCycles: [number, number, number], scale: number) =>
      judgeE3With(withoutGender(lifeCycles), { scale, cuts: [0, 1] }).value;

    expect(at([1, 1, 5], 1)).toBe(1);
    expect(at([1, 1, 9], 1)).toBe(2);
    expect(at([1, 1, 9], 1.5)).toBe(2);
    expect(at([9, 1, 1], 1.5)).toBe(-2);
    expect(at([3, 7, 3], 1)).toBe(0);
  });

  it("성별이 있으면 순행 1 과 좋은 대운 개수 4 의 사주 몫 0.5 에 0.75 를 곱해 더한다", () => {
    const gods: TenGod[] = ["비견", "비견", "비견", "비견", "겁재", "겁재", "겁재", "겁재"];
    const indicators = timingIndicatorsFromReadings(readingsOf([3, 3, 3], { gods, direction: "forward", startAge: 3 }));

    expect(judgeE3With(indicators, { scale: 1, cuts: [0, 1] }).value).toBeCloseTo(0.375, 12);
    expect(judgeE3With(indicators, { scale: 2, cuts: [0, 1] }).value).toBeCloseTo(0.75, 12);
  });

  it("역행이면 사주 몫의 방향 항이 -1 이 된다", () => {
    const gods: TenGod[] = ["비견", "비견", "비견", "비견", "겁재", "겁재", "겁재", "겁재"];
    const indicators = timingIndicatorsFromReadings(readingsOf([3, 3, 3], { gods, direction: "backward", startAge: 3 }));

    expect(judgeE3With(indicators, { scale: 1, cuts: [0, 1] }).value).toBeCloseTo(-0.375, 12);
  });
});

describe("판정 함수가 쓰는 기본 상수", () => {
  it("판정 함수 둘은 스펙 상수의 척도와 경계로 안쪽 판정과 같은 값을 낸다", async () => {
    const { TIMING_AXIS_SPEC } = await import("../timing/spec");
    const indicators: TimingIndicators = withoutGender([5, 8, 1]);
    const params = { scale: TIMING_AXIS_SPEC.scale, cuts: TIMING_AXIS_SPEC.bandCutsWithGender };

    expect(judgeE2(indicators)).toEqual(judgeE2With(indicators, params));
    expect(judgeE3(indicators)).toEqual(judgeE3With(indicators, params));
  });
});
