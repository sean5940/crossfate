// @vitest-environment node
/**
 * TASK-2 의 TC-003·005: E2·E3 판정 근거가 정해진 시기 지표와 생애 주기 수뿐이다.
 *
 * 머리 단언은 기준 시각 셋(H0)이다. 구간 픽스처 B 는 `bandFixturesB()` 가 TC 첫 줄에서 찾는다.
 * 005 의 기대값은 ADR-0026 2.2·2.3 의 성별 없음 식을 시험 안에서 다시 계산한 값이다. 구현 상수는 `E2_E3_SCALE` 하나만 읽는다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SajuTimingIndicators, TimingIndicators } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { bandFixturesB, loadAxes } from "./support/axes-access";
import { P1, P2, P3, P4, P5, P6, withoutGender } from "./support/fixtures";
import { assertBoundaryReferenceTimes, once } from "./support/headers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** 근거가 기준 시각과 이어질 법한 낱말을 키 이름에 쓰지 않았는지 보는 정규식이다. */
const TIME_WORDS = /year|seun|annual|personal|current|now|age/i;

function sajuOf(indicators: TimingIndicators, label: string): SajuTimingIndicators {
  expect(indicators.saju, `${label} 의 사주 지표`).not.toBeNull();
  return indicators.saju as SajuTimingIndicators;
}

describe("TASK-2 시기 지표", () => {
  it("TC-e2-e3-54-23-003 성별을 넣은 입력의 E2·E3 근거에 대운 시기 지표와 생애 주기 수만 있다", async () => {
    const fixtures = await bandFixturesB();
    const { computeAxes, computeTimingIndicators, judgeE2, judgeE3, lifeCyclesOf, luckStartBandOf } = await loadAxes();

    const inputs: { label: string; input: BirthInput }[] = [
      { label: "P1", input: P1 },
      { label: "P3", input: P3 },
      { label: "P5", input: P5 },
      { label: "P6", input: P6 },
      ...(["early", "mid", "late"] as const).map((band) => ({ label: `구간 ${band}`, input: fixtures.withGender[band]?.input as BirthInput })),
    ];

    for (const { label, input } of inputs) {
      const indicators = computeTimingIndicators(input);
      const saju = sajuOf(indicators, label);
      const e2 = judgeE2(indicators);
      const e3 = judgeE3(indicators);

      for (const [axis, judgement] of [["E2", e2], ["E3", e3]] as const) {
        const basis = judgement.basis;

        expect(Object.keys(basis).sort(), `${label} ${axis} 근거의 키`).toEqual(["goodLuckCount", "goodLuckIndex", "lifeCycles", "luckDirection", "luckStartBand"]);
        expect(basis.luckStartBand, `${label} ${axis} 근거의 luckStartBand`).toBe(saju.luckStartBand);
        expect(basis.luckDirection, `${label} ${axis} 근거의 luckDirection`).toBe(saju.luckDirection);
        expect(basis.goodLuckIndex, `${label} ${axis} 근거의 goodLuckIndex`).toBe(saju.goodLuckIndex);
        expect(basis.goodLuckCount, `${label} ${axis} 근거의 goodLuckCount`).toBe(saju.goodLuckCount);
        expect(basis.lifeCycles, `${label} ${axis} 근거의 lifeCycles`).toEqual(indicators.lifeCycles);
        expect(Object.keys(basis).filter((key) => TIME_WORDS.test(key)), `${label} ${axis} 근거에서 기준 시각을 닮은 키`).toEqual([]);
      }

      expect(saju.luckStartBand, `${label} 의 luckStartBand`).toBe(luckStartBandOf(saju.luckStartAge));
      expect(indicators.lifeCycles, `${label} 의 lifeCycles`).toEqual(lifeCyclesOf(input.date));

      const axes = computeAxes(input);
      expect(axes.e2, `${label} computeAxes 의 e2`).toEqual(e2);
      expect(axes.e3, `${label} computeAxes 의 e3`).toEqual(e3);
    }
  });

  it("TC-e2-e3-54-23-005 성별을 넣지 않은 입력의 E2·E3 근거는 생애 주기 수뿐이고 그 값만으로 판정이 정해진다", async () => {
    const fixtures = await bandFixturesB();
    const { E2_E3_SCALE, computeAxes, computeTimingIndicators, lifeCyclesOf } = await loadAxes();

    const inputs: { label: string; input: BirthInput }[] = [
      { label: "P2", input: P2 },
      { label: "P4", input: P4 },
      { label: "P5 성별 없음", input: withoutGender(P5) },
      { label: "P6 성별 없음", input: withoutGender(P6) },
      ...(["early", "mid", "late"] as const).map((band) => ({ label: `구간 ${band} 성별 없음`, input: fixtures.withoutGender[band]?.input as BirthInput })),
    ];

    for (const { label, input } of inputs) {
      const indicators = computeTimingIndicators(input);
      const axes = computeAxes(input);

      // ADR-0026 2.2·2.3 의 성별 없음 식이다.
      const cycles = lifeCyclesOf(input.date);
      const peak = cycles.indexOf(Math.max(...cycles)) as 0 | 1 | 2;
      const expectedBand = (["early", "mid", "late"] as const)[peak];
      const expectedE3 = clamp(clamp((cycles[2] - cycles[0]) / 4, -2, 2) * E2_E3_SCALE, -2, 2);
      const expectedE2 = clamp((1 - 2 * (peak / 2)) * 2 * E2_E3_SCALE, -2, 2);

      expect(indicators.saju, `${label} 의 사주 지표`).toBeNull();
      expect(indicators.lifeCycles, `${label} 의 lifeCycles`).toEqual(cycles);
      expect(indicators.peakCycle, `${label} 의 peakCycle`).toBe(peak);
      expect(Object.keys(axes.e2.basis), `${label} E2 근거의 키`).toEqual(["lifeCycles"]);
      expect(Object.keys(axes.e3.basis), `${label} E3 근거의 키`).toEqual(["lifeCycles"]);
      expect(axes.e2.band, `${label} E2 구간`).toBe(expectedBand);
      expect(Math.abs(axes.e2.value - expectedE2), `${label} E2 원값 ${axes.e2.value} 와 식의 값 ${expectedE2} 차이`).toBeLessThanOrEqual(1e-9);
      expect(Math.abs(axes.e3.value - expectedE3), `${label} E3 원값 ${axes.e3.value} 와 식의 값 ${expectedE3} 차이`).toBeLessThanOrEqual(1e-9);
    }

    expect(lifeCyclesOf("1990-05-17")).toEqual([5, 8, 1]);
    expect(computeAxes(P2).e2.band).toBe("mid");
  });
});
