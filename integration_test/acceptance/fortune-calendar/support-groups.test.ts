// @vitest-environment node
/**
 * 그룹 픽스처 도우미가 계획의 입력 표대로 서는지 확인한다.
 * 축 점수 기대값은 구현 함수를 부르지 않고 입력 표에서 한 번 산술해 상수와 견준다.
 */

import { describe, expect, it } from "vitest";

import { WORK_AXES } from "@/server/groups/work-axes";

import {
  GROUP_AXIS_EXPECTED,
  GROUP_CREATED_AT,
  GROUP_IDS,
  GROUP_PEER_NO,
  GROUP_RESULTS,
  groupPersonSource,
  subAxisValuesOf,
} from "./support/groups";
import type { GroupMemberKey } from "./support/groups";

const AXIS_ORDER = ["pace", "structure", "communication", "decision"] as const;

describe("env: 그룹 픽스처 입력 표", () => {
  it("env: 결과 넷의 결과 id·생년월일·일간이 표와 같다", () => {
    const rows = Object.values(GROUP_RESULTS).map((result) => [result.resultId, result.birth, result.dayMaster]);

    expect(rows).toEqual([
      ["r-a", "1990-05-17", 6],
      ["r-b", "1988-11-02", 1],
      ["r-c", "1993-02-21", 8],
      ["r-d", "1996-08-09", 4],
    ]);
  });

  it("env: 결과 넷의 일하는 방식 네 축 값이 표와 같다", () => {
    const rows = Object.values(GROUP_RESULTS).map((result) => AXIS_ORDER.map((axis) => result.axes[axis]));

    expect(rows).toEqual([
      [80, 35, 60, 50],
      [55, 90, 60, 41],
      [20, 50, 75, 66],
      [45, 45, 45, 45],
    ]);
  });

  it("env: 결과 넷의 소축 원값 열여섯 칸이 표와 같다", () => {
    const rows = Object.values(GROUP_RESULTS).map((result) => AXIS_ORDER.map((axis) => result.subAxisRaw[axis]));

    expect(rows).toEqual([
      [1.2, -0.6, 0.4, 0],
      [0.2, 1.6, 0.4, -0.36],
      [-1.2, 0, 1, 0.64],
      [-0.2, -0.2, -0.2, -0.2],
    ]);
  });

  it("env: 소축 원값 열여섯 칸은 모두 -2 이상 2 이하다", () => {
    const values = Object.values(GROUP_RESULTS).flatMap((result) => AXIS_ORDER.map((axis) => result.subAxisRaw[axis]));

    expect(values).toHaveLength(16);
    for (const value of values) {
      expect(value).toBeGreaterThanOrEqual(-2);
      expect(value).toBeLessThanOrEqual(2);
    }
  });

  it("env: 소축 원값에 2 를 더해 25 를 곱한 값의 반올림이 옮긴 값 칸과 같다", () => {
    for (const result of Object.values(GROUP_RESULTS)) {
      for (const axis of AXIS_ORDER) expect(Math.round((result.subAxisRaw[axis] + 2) * 25)).toBe(result.axes[axis]);
    }
  });

  it("env: 그룹 id 넷은 서로 다르고 모두 소문자 base32 열 글자다", () => {
    const ids = Object.values(GROUP_IDS);

    expect(new Set(ids).size).toBe(4);
    for (const id of ids) expect(id).toMatch(/^[a-z2-7]{10}$/);
  });

  it("env: 동료 번호는 A 1·B 2·C 3·D 4 이고 그룹을 만든 기본 시각은 2027-02-01 10:00 KST 다", () => {
    expect(GROUP_PEER_NO).toEqual({ A: 1, B: 2, C: 3, D: 4 });
    expect(GROUP_CREATED_AT.toISOString()).toBe("2027-02-01T01:00:00.000Z");
  });
});

describe("env: 소축 값 만들기", () => {
  it("env: 축에 묶인 모든 소축 id 에 그 축의 원값이 들어가고 다른 id 는 없다", () => {
    const values = subAxisValuesOf(GROUP_RESULTS.B.subAxisRaw);

    for (const axis of WORK_AXES) {
      for (const subAxis of axis.subAxes) expect(values[subAxis]).toBe(GROUP_RESULTS.B.subAxisRaw[axis.id]);
    }
    expect(Object.keys(values)).toHaveLength(WORK_AXES.flatMap((axis) => axis.subAxes).length);
  });

  it("env: 축 값이 하나 빠지면 그 축 이름을 밝히고 던지며 빠지지 않은 입력은 던지지 않는다", () => {
    const { decision: _removed, ...withoutDecision } = GROUP_RESULTS.A.subAxisRaw;

    expect(() => subAxisValuesOf(withoutDecision)).toThrow("decision");
    expect(() => subAxisValuesOf(GROUP_RESULTS.A.subAxisRaw)).not.toThrow();
  });

  it("env: 사전의 축 순서는 pace, structure, communication, decision 이다", () => {
    expect(WORK_AXES.map((axis) => axis.id)).toEqual([...AXIS_ORDER]);
  });
});

describe("env: 축 점수 손계산 기대값", () => {
  // 100 - |차이| 와 평균의 반올림을 입력 표에서 한 번 계산한다.
  const fromInputs = (viewer: GroupMemberKey, peer: GroupMemberKey) => {
    const scores = AXIS_ORDER.map((axis) => 100 - Math.abs(GROUP_RESULTS[viewer].axes[axis] - GROUP_RESULTS[peer].axes[axis]));
    return { scores, overall: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) };
  };

  it("env: B 와 A 는 75·45·100·91 종합 78 이고 입력 표에서 계산한 값과 같다", () => {
    expect(GROUP_AXIS_EXPECTED["B:A"]).toEqual({ scores: [75, 45, 100, 91], overall: 78 });
    expect(fromInputs("B", "A")).toEqual(GROUP_AXIS_EXPECTED["B:A"]);
  });

  it("env: B 와 C, B 와 D, C 와 A 의 기대값이 입력 표에서 계산한 값과 같다 (81.5 와 73.5 는 올림)", () => {
    expect(fromInputs("B", "C")).toEqual(GROUP_AXIS_EXPECTED["B:C"]);
    expect(fromInputs("B", "D")).toEqual(GROUP_AXIS_EXPECTED["B:D"]);
    expect(fromInputs("C", "A")).toEqual(GROUP_AXIS_EXPECTED["C:A"]);
    expect(GROUP_AXIS_EXPECTED["B:D"]?.overall).toBe(82);
    expect(GROUP_AXIS_EXPECTED["C:A"]?.overall).toBe(74);
  });
});

describe("env: 그룹 사람 출처", () => {
  it("env: 결과 넷은 사람과 소축 값을 내고 지운 것으로 표시한 결과는 둘 다 null 이다", async () => {
    const source = groupPersonSource({ missing: ["r-c"] });

    expect(await source.person("r-a")).toEqual({ birth: { year: 1990, month: 5, day: 17 }, dayMaster: 6 });
    expect(await source.subAxes("r-b")).toEqual(subAxisValuesOf(GROUP_RESULTS.B.subAxisRaw));
    expect(await source.person("r-c")).toBeNull();
    expect(await source.subAxes("r-c")).toBeNull();
  });
});
