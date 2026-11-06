import { computeAll, computeBirthReadings, type BirthInput } from "@crossfate/engines";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AXES } from "../definitions";
import { computeAxes, crossRead, timingVerdict } from "../index";
import { SUB_AXIS_IDS, TYPE_KEYS } from "../keys";
import { computeTimingIndicators } from "../timing/indicators";
import { judgeE2, judgeE3 } from "../timing/judge";

const INPUTS: Record<string, BirthInput> = {
  "성별과 시각이 있다": { date: "1990-05-17", time: "09:30", gender: "female" },
  "성별만 있다": { date: "1984-11-22", gender: "male" },
  "성별이 없다": { date: "1999-12-31", time: "23:40" },
  "생년월일뿐이다": { date: "2000-02-29" },
};

describe("computeAxes", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(Object.entries(INPUTS))("입력이 %s 이면 E2·E3 판정이 지표에서 만든 판정 함수 값과 같다", (_name, input) => {
    const indicators = computeTimingIndicators(input);
    const result = computeAxes(input);

    expect(result.e2).toEqual(judgeE2(indicators));
    expect(result.e3).toEqual(judgeE3(indicators));
  });

  it("소축 키는 소축 id 열아홉 개이고 E2·E3 값은 판정 값이다", () => {
    const result = computeAxes(INPUTS["성별과 시각이 있다"]!);

    expect(Object.keys(result.subAxes)).toEqual([...SUB_AXIS_IDS]);
    expect(Object.keys(result.subAxes)).toHaveLength(19);
    expect(result.subAxes.E2).toBe(result.e2.value);
    expect(result.subAxes.E3).toBe(result.e3.value);
  });

  it("유형 키는 유형 키 서른두 개 안에 든다", () => {
    for (const input of Object.values(INPUTS)) {
      expect(TYPE_KEYS).toContain(computeAxes(input).typeKey);
    }
  });

  it("체계 읽기의 기준 시각을 바꿔도 E2·E3 판정과 소축 값과 유형 키가 같다", () => {
    const before = new Date("2026-09-06T00:00:00+09:00");
    const after = new Date("2040-01-01T00:00:00+09:00");

    for (const input of Object.values(INPUTS)) {
      const a = crossRead(computeAll(input, before));
      const b = crossRead(computeAll(input, after));

      expect(b.timing, JSON.stringify(input)).toEqual(a.timing);
      expect(
        b.verdicts.map((v) => v.average),
        JSON.stringify(input),
      ).toEqual(a.verdicts.map((v) => v.average));
    }
  });

  it("시스템 시계를 2026-09-06 에서 2040-01-01 로 옮겨도 computeAxes 와 computeTimingIndicators 결과가 같다", () => {
    const readAll = () =>
      Object.values(INPUTS).map((input) => ({
        axes: computeAxes(input),
        timing: computeTimingIndicators(input),
      }));

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-06T00:00:00+09:00"));
    const before = readAll();
    vi.setSystemTime(new Date("2040-01-01T00:00:00+09:00"));

    expect(readAll()).toEqual(before);
  });
});

describe("crossRead 의 시기 verdict", () => {
  it("E2·E3 verdict 는 점수 목록이 비어 있고 평균이 시기 판정 값이다", () => {
    const cross = crossRead(computeBirthReadings(INPUTS["성별과 시각이 있다"]!));

    for (const [id, judged] of [["E2", cross.timing.e2], ["E3", cross.timing.e3]] as const) {
      expect(cross.byAxis[id].scores, id).toEqual([]);
      expect(cross.byAxis[id].average, id).toBe(judged.value);
    }
  });

  it("그 밖 열일곱 축의 verdict 는 체계 점수 개수가 참여 체계 수와 같다", () => {
    const cross = crossRead(computeBirthReadings(INPUTS["성별이 없다"]!));

    for (const v of cross.verdicts.filter((x) => x.axis.id !== "E2" && x.axis.id !== "E3")) {
      expect(v.scores, v.axis.id).toHaveLength(v.axis.participants.length);
    }
    expect(cross.verdicts).toHaveLength(AXES.length);
  });
});

describe("timingVerdict", () => {
  const e2 = AXES.find((axis) => axis.id === "E2")!;

  it("값이 양수이면 방향 1 의 합의이고 평균이 그 값이다", () => {
    expect(timingVerdict(e2, 1.3)).toMatchObject({ kind: "consensus", direction: 1, average: 1.3, scores: [] });
  });

  it("값이 음수이면 방향 -1 의 합의다", () => {
    expect(timingVerdict(e2, -0.4)).toMatchObject({ kind: "consensus", direction: -1, average: -0.4 });
  });

  it("값이 0 이면 판정하지 않는다", () => {
    expect(timingVerdict(e2, 0)).toMatchObject({ kind: "none", direction: 0, average: 0 });
  });
});
