import { afterEach, describe, expect, it, vi } from "vitest";

import { computeAll, COMPUTE_ALL_REFERENCE_NOW_ISO } from "../index";

const INPUT = { date: "1990-05-17", time: "09:30", gender: "female" as const };

describe("computeAll 의 기본 기준 시각", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("기준 시각을 넘기지 않으면 2026-09-06 을 넘긴 것과 같은 결과를 낸다", () => {
    expect(COMPUTE_ALL_REFERENCE_NOW_ISO).toBe("2026-09-06T00:00:00.000Z");

    expect(computeAll(INPUT)).toEqual(computeAll(INPUT, new Date("2026-09-06T00:00:00Z")));
  });

  it("시스템 시각이 2027-03-01 로 넘어가도 기준 시각을 넘기지 않은 결과가 바뀌지 않는다", () => {
    const before = computeAll(INPUT);

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-03-01T00:00:00Z"));

    expect(computeAll(INPUT)).toEqual(before);
  });

  it("기준 시각을 직접 넘기면 그 시각을 쓴다", () => {
    expect(computeAll(INPUT, new Date("2030-01-01T00:00:00Z"))).not.toEqual(computeAll(INPUT));
  });
});
