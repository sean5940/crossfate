import { afterEach, describe, expect, it, vi } from "vitest";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import {
  SUB_AXIS_RAW_MAX,
  SUB_AXIS_RAW_MIN,
  WORK_AXES,
  subAxisPercent,
  workAxisValue,
} from "@/server/groups/work-axes";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";
import { subAxesOfReading } from "./person-sub-axes";

// 그룹 픽스처 A·B·C 의 생년월일과 2월 29일생이다
const BIRTHS = ["1990-05-17", "1988-11-02", "1993-02-21", "2000-02-29"] as const;
const BUNDLED_IDS = WORK_AXES.flatMap((axis) => axis.subAxes);

function reading(date: string) {
  return { id: `r-${date}`, input: { date }, createdAt: "2026-09-06T00:00:00.000Z" };
}

function valuesOf(date: string) {
  const values = subAxesOfReading(reading(date));
  if (values === null) throw new Error("저장된 결과인데 소축 값이 null 이다");
  return values;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("subAxesOfReading: 저장된 결과의 개인 소축 원값", () => {
  it.each(BIRTHS)("%s 생 결과는 일하는 방식 축에 묶인 소축 id 를 빠짐없이 키로 낸다", (date) => {
    expect(Object.keys(valuesOf(date)).sort()).toEqual([...BUNDLED_IDS].sort());
  });

  it.each(BIRTHS)("%s 생 결과의 모든 값은 -2 이상 +2 이하의 유한한 수다", (date) => {
    for (const value of Object.values(valuesOf(date))) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(SUB_AXIS_RAW_MIN);
      expect(value).toBeLessThanOrEqual(SUB_AXIS_RAW_MAX);
    }
  });

  it.each(BIRTHS)("%s 생 결과의 값으로 점수를 옮기고 축 값을 내도 던지지 않는다", (date) => {
    const values = valuesOf(date);

    expect(() => {
      for (const [id, value] of Object.entries(values)) subAxisPercent(id, value);
      for (const axis of WORK_AXES) workAxisValue(values, axis);
    }).not.toThrow();
  });

  it.each(BIRTHS)("%s 생 결과의 값은 기존 결과 계산이 낸 소축 평균과 같다", (date) => {
    const { verdicts } = crossRead(computeAll({ date }, REFERENCE_TIME_2026_09_06));
    const values = valuesOf(date);

    for (const id of BUNDLED_IDS) {
      expect(values[id]).toBe(verdicts.find((entry) => entry.axis.id === id)?.average);
    }
  });

  it("같은 결과를 두 번 부르면 같은 값이 나온다", () => {
    expect(valuesOf("1990-05-17")).toEqual(valuesOf("1990-05-17"));
  });

  it("저장소에 결과가 없어 null 이 넘어오면 null 이다", () => {
    expect(subAxesOfReading(null)).toBeNull();
  });

  it("호출 시점의 현재 시각이 달라도 같은 값이 나온다", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2020-01-01T00:00:00.000Z"));
    const early = valuesOf("1990-05-17");
    vi.setSystemTime(new Date("2031-07-15T12:00:00.000Z"));

    expect(valuesOf("1990-05-17")).toEqual(early);
  });
});
