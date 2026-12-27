import { describe, expect, it } from "vitest";

import { coloOf, parseOptions, quantile, summarize } from "../cold-ttfb.mjs";

describe("잠든 서버의 첫 글자를 재는 도구", () => {
  it("가운데값과 90번째 값을 실제로 잰 값에서 고른다", () => {
    const values = [0.9, 0.1, 0.5, 0.3, 0.7, 0.2, 0.4, 0.6, 0.8, 1];
    expect(quantile(values, 0.5)).toBe(0.5);
    expect(quantile(values, 0.9)).toBe(0.9);
    expect(quantile([], 0.5)).toBeNull();
  });

  it("접속 지점과 앞단의 답마다 나누고 실패는 값에 넣지 않는다", () => {
    const rows = [
      { colo: "LAX", front: "hit", excess_s: 0.2, error: "" },
      { colo: "LAX", front: "hit", excess_s: 0.4, error: "" },
      { colo: "SEA", front: "", excess_s: 0.9, error: "" },
      { colo: "", front: "", excess_s: "", error: "끊김" },
    ];
    expect(summarize(rows)).toEqual([
      { key: "LAX hit", count: 2, median: 0.2, p90: 0.4 },
      { key: "SEA 앞단 없음", count: 1, median: 0.9, p90: 0.9 },
      { key: "실패", count: 1, median: null, p90: null },
    ]);
  });

  it("접속 지점을 cf-ray 끝에서 읽는다", () => {
    expect(coloOf("9f1c2d3e4a5b6c7d-LAX")).toBe("LAX");
    expect(coloOf(undefined)).toBe("?");
  });

  it("서버가 다시 잠들 만큼 쉬지 않는 값은 거절한다", () => {
    expect(() => parseOptions(["--gap-minutes", "12"])).toThrow("12");
    expect(() => parseOptions(["--count", "0"])).toThrow("--count");
    expect(() => parseOptions(["--paths", "guides"])).toThrow("--paths");
    expect(() => parseOptions(["--origin", "http://crossfate.app"])).toThrow("https");
    expect(parseOptions([])).toMatchObject({ count: 20, gapMinutes: 13, origin: "https://crossfate.app" });
  });
});
