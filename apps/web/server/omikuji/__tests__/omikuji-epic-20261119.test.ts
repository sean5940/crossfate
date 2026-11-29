// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  INITIAL_SHAKE,
  SHAKE_NOISE_FLOOR,
  SHAKE_TARGET,
  SHAKE_TARGET_BASE,
  shakeStep,
  type MotionSample,
} from "@/components/omikuji/gauge";
import {
  drawStageReducer,
  initialDrawStage,
  pullDurationMs,
  shakeEndDelayMs,
  type DrawStageEvent,
  type DrawStageState,
} from "@/components/omikuji/draw-stage";

import {
  HYUNG_GRADES,
  OMIKUJI_GRADES,
  OMIKUJI_GRADE_PERCENT,
  OMIKUJI_GRADE_WEIGHTS,
  OMIKUJI_WEIGHT_TOTAL,
  gradeForRoll,
  validateGradeWeights,
  type OmikujiGrade,
} from "../grades";

/** ADR-0047 2.1 확률표를 시험 안에 따로 적은 값이다. 구현 상수를 읽어 만들지 않는다. */
const TABLE_WEIGHTS: Readonly<Record<OmikujiGrade, number>> = {
  daeun: 3750,
  jungun: 5625,
  soun: 9375,
  botong: 11250,
  sohyung: 42000,
  junghyung: 21000,
  daehyung: 7000,
};

const TABLE_PERCENT = [3.75, 5.625, 9.375, 11.25, 42, 21, 7];

describe("확률표 (ADR-0047 2.1)", () => {
  it("omikuji grade weights table", () => {
    expect(OMIKUJI_GRADES.map((grade) => OMIKUJI_GRADE_WEIGHTS[grade])).toEqual([3750, 5625, 9375, 11250, 42000, 21000, 7000]);
    expect(OMIKUJI_WEIGHT_TOTAL).toBe(100000);
    expect(OMIKUJI_GRADES.reduce((sum, grade) => sum + OMIKUJI_GRADE_WEIGHTS[grade], 0)).toBe(100000);
    expect(HYUNG_GRADES.reduce((sum, grade) => sum + OMIKUJI_GRADE_WEIGHTS[grade], 0)).toBe(70000);
    const rest = OMIKUJI_GRADES.filter((grade) => !(HYUNG_GRADES as readonly OmikujiGrade[]).includes(grade));
    expect(rest.reduce((sum, grade) => sum + OMIKUJI_GRADE_WEIGHTS[grade], 0)).toBe(30000);
    expect(OMIKUJI_GRADES.map((grade) => OMIKUJI_GRADE_PERCENT[grade])).toEqual(TABLE_PERCENT);

    expect(validateGradeWeights()).toEqual([]);
    expect(validateGradeWeights([] as unknown as Record<OmikujiGrade, number>).length).toBeGreaterThanOrEqual(1);
    expect(validateGradeWeights({ ...TABLE_WEIGHTS, sohyung: 43000, botong: 10250 }).length).toBeGreaterThanOrEqual(1);
    expect(validateGradeWeights({ ...TABLE_WEIGHTS, jungun: 5625.5, soun: 9374.5 }).length).toBeGreaterThanOrEqual(1);
  });

  it("omikuji roll maps to grade", () => {
    const boundaries: ReadonlyArray<readonly [number, OmikujiGrade]> = [
      [0, "daeun"],
      [3749, "daeun"],
      [3750, "jungun"],
      [9374, "jungun"],
      [9375, "soun"],
      [18749, "soun"],
      [18750, "botong"],
      [29999, "botong"],
      [30000, "sohyung"],
      [71999, "sohyung"],
      [72000, "junghyung"],
      [92999, "junghyung"],
      [93000, "daehyung"],
      [99999, "daehyung"],
    ];

    expect(boundaries.map(([roll]) => gradeForRoll(roll))).toEqual(boundaries.map(([, grade]) => grade));
    expect(() => gradeForRoll(-1)).toThrow(RangeError);
    expect(() => gradeForRoll(100000)).toThrow(RangeError);
    expect(() => gradeForRoll(1.5)).toThrow(RangeError);
  });
});

describe("흔들기 문턱 (ADR-0047 2.2)", () => {
  /** 앞 표본과의 차이가 바닥 + 1 이라 표본마다 정확히 1 이 쌓이는 표본 열이다. 첫 표본은 기준만 정한다. */
  function samplesFor(total: number): MotionSample[] {
    return Array.from({ length: total + 1 }, (_, index) => ({ x: index % 2 === 0 ? 0 : SHAKE_NOISE_FLOOR + 1, y: 0, z: 0 }));
  }

  function foldShake(total: number): { total: number; gauge: number } {
    const state = samplesFor(total).reduce(shakeStep, INITIAL_SHAKE);
    return { total: state.total, gauge: state.gauge };
  }

  it("omikuji shake target is twice the base", () => {
    expect(SHAKE_TARGET).toBe(SHAKE_TARGET_BASE * 2);
    expect(foldShake(2 * SHAKE_TARGET_BASE - 1)).toEqual({ total: 2 * SHAKE_TARGET_BASE - 1, gauge: 99 });
    expect(foldShake(2 * SHAKE_TARGET_BASE)).toEqual({ total: 2 * SHAKE_TARGET_BASE, gauge: 100 });
    expect(foldShake(SHAKE_TARGET_BASE).gauge).toBe(50);
  });
});

describe("산통 연출 단계 (ADR-0047 2.3)", () => {
  /** 이벤트를 차례로 먹여 단계 열을 낸다. 시작 상태는 서 있는 상태다. */
  function stagesAfter(events: readonly DrawStageEvent[], from: DrawStageState = initialDrawStage()): string[] {
    const stages: string[] = [];
    let state = from;
    for (const event of events) {
      state = drawStageReducer(state, event);
      stages.push(state.stage);
    }
    return stages;
  }

  it("omikuji draw stage reducer", () => {
    // 응답이 흔들림 중에 먼저 오면 흔들림 끝을 기다렸다가 막대로 간다
    expect(stagesAfter([{ type: "begin", motion: "full" }, { type: "response_ok" }, { type: "shake_end" }, { type: "pull_end" }])).toEqual([
      "shake",
      "shake",
      "pull",
      "done",
    ]);
    // 응답이 오기 전에 흔들림 끝이 와도 흔들림에 머문다
    expect(stagesAfter([{ type: "begin", motion: "full" }, { type: "shake_end" }])).toEqual(["shake", "shake"]);
    // 움직임 줄이기는 응답이 오는 즉시 막대로 간다
    expect(stagesAfter([{ type: "begin", motion: "reduced" }, { type: "response_ok" }, { type: "pull_end" }])).toEqual(["shake", "pull", "done"]);
    // 실패하면 서고 막대는 올라오지 않는다. 다시 시도가 성공하면 흔들림 없이 막대로 간다
    expect(stagesAfter([{ type: "begin", motion: "full" }, { type: "response_failed" }, { type: "response_ok" }, { type: "pull_end" }])).toEqual([
      "shake",
      "idle",
      "pull",
      "done",
    ]);
    // 끝난 단계는 begin 만 받고, 흔들림 중의 begin 은 무시한다
    const done: DrawStageState = { stage: "done", motion: "full", responded: true };
    expect(stagesAfter([{ type: "response_ok" }, { type: "shake_end" }, { type: "response_failed" }], done)).toEqual(["done", "done", "done"]);
    expect(stagesAfter([{ type: "begin", motion: "reduced" }], done)).toEqual(["shake"]);
    const shaking = drawStageReducer(initialDrawStage(), { type: "begin", motion: "full" });
    expect(drawStageReducer(shaking, { type: "begin", motion: "reduced" })).toEqual(shaking);
    expect(drawStageReducer(initialDrawStage(), { type: "begin", motion: "reduced" }).motion).toBe("reduced");
    expect(stagesAfter([{ type: "begin", motion: "full" }, { type: "reset" }])).toEqual(["shake", "idle"]);
    // 연출 길이는 ADR-0056 6절 값이다(올라옴 660 + 머묾 160, 움직임 줄이기 머묾 700).
    expect(pullDurationMs("full")).toBe(820);
    expect(pullDurationMs("reduced")).toBe(700);
  });

  it("omikuji shake end delay", () => {
    // 최소 횟수 2번(ADR-0056 2.2). 표 값은 ADR-0056 6절이다.
    expect([0, 1, 560, 561, 1000].map(shakeEndDelayMs)).toEqual([560, 559, 0, 279, 120]);
  });
});
