import { afterEach, describe, expect, it } from "vitest";
import { isPhaseReleased, phaseOf, releasedPhases } from "./release";

const ORIGINAL = process.env.FORTUNE_CALENDAR_PHASES;

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.FORTUNE_CALENDAR_PHASES;
  else process.env.FORTUNE_CALENDAR_PHASES = ORIGINAL;
});

function phasesWith(value: string | undefined): string[] {
  if (value === undefined) delete process.env.FORTUNE_CALENDAR_PHASES;
  else process.env.FORTUNE_CALENDAR_PHASES = value;
  return [...releasedPhases()].sort();
}

describe("releasedPhases: FORTUNE_CALENDAR_PHASES 를 요청마다 읽는다", () => {
  it("값이 없으면 빈 집합이다", () => {
    expect(phasesWith(undefined)).toEqual([]);
  });

  it("빈 문자열이면 빈 집합이다", () => {
    expect(phasesWith("")).toEqual([]);
  });

  it("week 만 적으면 week 하나다", () => {
    expect(phasesWith("week")).toEqual(["week"]);
  });

  it("쉼표 뒤 공백이 있어도 세 단계를 모두 연다", () => {
    expect(phasesWith("week, year,group")).toEqual(["group", "week", "year"]);
  });

  it("모르는 이름은 버리고 아는 이름만 연다", () => {
    expect(phasesWith("week,unknown")).toEqual(["week"]);
  });

  it("값을 바꾸면 다음 호출에 바뀐 값이 나온다", () => {
    expect(phasesWith("week")).toEqual(["week"]);
    expect(phasesWith("year")).toEqual(["year"]);
  });
});

describe("isPhaseReleased · phaseOf", () => {
  it("열린 단계만 true 다", () => {
    process.env.FORTUNE_CALENDAR_PHASES = "week";
    expect(isPhaseReleased("week")).toBe(true);
    expect(isPhaseReleased("year")).toBe(false);
  });

  it("상품마다 자기 단계로 옮긴다", () => {
    expect(["week-deep", "year-deep", "group-deep"].map((p) => phaseOf(p as never))).toEqual(["week", "year", "group"]);
  });
});
