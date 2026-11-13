// @vitest-environment jsdom
/**
 * TASK-2 의 TC-006·007: 바꾸기 전 커밋에서 뽑은 골든 파일과 지금 판을 값 그대로 견준다.
 *
 * 006 은 출생 시각이 없는 입력의 대운수·순역행(`birth-time-default.json`), 007 은 소축 ID·유형 키 목록(`axes-keys.json`)이다.
 * 007 은 바꾸기 전과 같아야 하는 값이라 스텁 위에서도 통과한다(`baseline: green`).
 * 머리 단언은 두 골든의 `source_commit` 이다. 시험은 git 을 부르지 않고 커밋된 골든만 읽는다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { assertGoldenHead, once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import axesKeys from "./__golden__/axes-keys.json";
import birthTimeDefault from "./__golden__/birth-time-default.json";
import { R0, loadAxes, loadNarrate } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const headers = once(() => {
  assertGoldenHead("birth-time-default.json", birthTimeDefault);
  assertGoldenHead("axes-keys.json", axesKeys);
});

beforeEach(() => headers());

interface GoldenBirthEntry {
  label: string;
  input: BirthInput;
  luckStartAge: number | null;
  luckDirection: 1 | -1 | null;
}

/** 골든은 순역행을 1·-1 로 적었다. 지금 판의 표기로 옮기는 대응이다. */
const directionName = (direction: 1 | -1): "forward" | "backward" => (direction === 1 ? "forward" : "backward");

describe("TASK-2 골든", () => {
  it("TC-e2-e3-54-23-006 출생 시각이 없는 입력도 오류 없이 판정되고 기본 처리 값이 바꾸기 전과 같다", async () => {
    const { computeAxes, computeTimingIndicators } = await loadAxes();
    const { typeSnapshot } = await import("@/test-support/timing-sample");
    const entries = birthTimeDefault.inputs as GoldenBirthEntry[];

    expect(entries.length, "골든 입력 수").toBeGreaterThan(0);
    expect(entries.some((entry) => entry.input.gender !== undefined), "성별 있는 입력").toBe(true);
    expect(entries.some((entry) => entry.input.gender === undefined), "성별 없는 입력").toBe(true);

    for (const entry of entries) {
      const { label, input } = entry;
      const indicators = computeTimingIndicators(input);
      const axes = computeAxes(input);
      const snapshot = await typeSnapshot(input, "ko", R0());

      for (const [name, value] of [["axes E2", axes.e2.value], ["axes E3", axes.e3.value], ["스냅숏 E2", snapshot.e2.value], ["스냅숏 E3", snapshot.e3.value]] as const) {
        expect(Number.isFinite(value) && value >= -2 && value <= 2, `${label} ${name} 원값 ${value}`).toBe(true);
      }
      expect(["early", "mid", "late"], `${label} E2 구간`).toContain(axes.e2.band);

      if (input.gender === undefined) {
        expect(entry.luckStartAge, `${label} 골든의 대운수`).toBeNull();
        expect(entry.luckDirection, `${label} 골든의 순역행`).toBeNull();
        expect(indicators.saju, `${label} 의 사주 지표`).toBeNull();
      } else {
        expect(indicators.saju?.luckStartAge, `${label} 의 대운수`).toBe(entry.luckStartAge);
        expect(indicators.saju?.luckDirection, `${label} 의 순역행`).toBe(entry.luckDirection === null ? null : directionName(entry.luckDirection));
      }
    }
  });

  it("TC-e2-e3-54-23-007 소축 ID 19개와 유형 키 32개가 바꾸기 전과 같다", async () => {
    const { SUB_AXIS_IDS, TYPE_KEYS: axesTypeKeys } = await loadAxes();
    const { TYPE_KEYS: narrateTypeKeys } = await loadNarrate();

    expect(SUB_AXIS_IDS).toHaveLength(19);
    expect(new Set(SUB_AXIS_IDS).size).toBe(19);
    expect([...SUB_AXIS_IDS].sort()).toEqual([...axesKeys.subAxisIds].sort());
    expect(SUB_AXIS_IDS).toContain("E2");
    expect(SUB_AXIS_IDS).toContain("E3");

    for (const typeKeys of [axesTypeKeys, narrateTypeKeys]) {
      expect(typeKeys).toHaveLength(32);
      expect(new Set(typeKeys).size).toBe(32);
      expect([...typeKeys].sort()).toEqual([...axesKeys.typeKeys].sort());
    }
  });
});
