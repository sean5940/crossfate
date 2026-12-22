import { describe, expect, it } from "vitest";

import { computeNumerology, computeSaju, lifeCycleNumbers } from "../index";
import { BRANCHES, STEMS } from "../saju/ganzhi";

const NOW = new Date("2026-09-06T00:00:00+09:00");

describe("생애 주기 수", () => {
  it("1990-05-17 은 생월 5, 생일 8, 생년 1 이다", () => {
    expect(lifeCycleNumbers(1990, 5, 17)).toEqual([5, 8, 1]);
  });

  it("1999-12-31 은 생월 12 가 3, 생일 31 이 4, 생년 1999 가 1 이다", () => {
    expect(lifeCycleNumbers(1999, 12, 31)).toEqual([3, 4, 1]);
  });

  it("11월 22일생도 마스터 넘버로 남기지 않고 한 자리로 줄인다", () => {
    expect(lifeCycleNumbers(2000, 11, 22)).toEqual([2, 4, 2]);
  });

  it("2000-02-29 를 수비학으로 읽으면 raw 의 생애 주기 칸이 [2, 2, 2] 다", () => {
    const { raw } = computeNumerology({ date: "2000-02-29" }, NOW);

    expect(raw.lifeCycles).toEqual([2, 2, 2]);
  });
});

describe("대운 순역행", () => {
  /** 월주에서 대운 첫 기둥이 천간 한 칸 앞이면 순행, 한 칸 뒤면 역행이다. */
  function directionFromPillars(date: string, gender: "male" | "female") {
    const { raw } = computeSaju({ date, time: "12:00", gender }, NOW);
    const first = raw.luck![0]!.pillar;
    const stepOf = (list: readonly string[], from: string, to: string) =>
      (list.indexOf(to) - list.indexOf(from) + list.length) % list.length;

    const stemStep = stepOf(STEMS, raw.month.stem, first.stem);
    const branchStep = stepOf(BRANCHES, raw.month.branch, first.branch);
    if (stemStep === 1 && branchStep === 1) return "forward";
    if (stemStep === 9 && branchStep === 11) return "backward";
    throw new Error(`대운 첫 기둥이 월주 옆 칸이 아니다: ${date} ${gender}`);
  }

  it("1950~2009 의 해마다 남녀 모두 월주에서 대운 기둥이 나아가는 방향과 raw 가 같다", () => {
    for (let year = 1950; year <= 2009; year += 1) {
      for (const gender of ["male", "female"] as const) {
        const date = `${year}-${String((year % 12) + 1).padStart(2, "0")}-15`;
        const { raw } = computeSaju({ date, time: "12:00", gender }, NOW);

        expect(raw.luckDirection, `${date} ${gender}`).toBe(directionFromPillars(date, gender));
      }
    }
  });

  it("같은 생년월일이면 남자와 여자의 방향이 서로 반대다", () => {
    const male = computeSaju({ date: "1990-05-17", gender: "male" }, NOW).raw;
    const female = computeSaju({ date: "1990-05-17", gender: "female" }, NOW).raw;

    expect([male.luckDirection, female.luckDirection].sort()).toEqual(["backward", "forward"]);
  });

  it("성별이 없으면 방향도 대운도 null 이다", () => {
    const { raw } = computeSaju({ date: "1990-05-17", time: "09:30" }, NOW);

    expect(raw.luckDirection).toBeNull();
    expect(raw.luck).toBeNull();
  });
});

describe("지금 대운의 나이", () => {
  it("표준시가 UTC+8:30 이던 해의 12월 31일 밤 11시 45분에 태어나도 태어난 해부터 센다", () => {
    const ageOf = (time: string) =>
      computeSaju({ date: "1955-12-31", time, gender: "male" }, NOW).raw.currentLuck?.age;

    expect(ageOf("12:00")).toBe(2026 - 1955 + 1);
    expect(ageOf("23:45")).toBe(2026 - 1955 + 1);
  });
});
