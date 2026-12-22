// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isSonFreeDay, solarToLunar } from "../solar-to-lunar";

describe("날짜 문자열 음력 변환", () => {
  it.each([
    ["1900-01-31", { year: 1900, month: 1, day: 1, leap: false }],
    ["2027-02-06", { year: 2026, month: 12, day: 30, leap: false }],
    ["2027-02-07", { year: 2027, month: 1, day: 1, leap: false }],
  ])("%s 의 음력을 낸다", (date, lunar) => {
    expect(solarToLunar(date)).toStrictEqual(lunar);
  });

  it("약속한 범위의 끝 날도 음력을 낸다", () => {
    expect(solarToLunar("2100-12-31")).not.toBeNull();
  });

  it.each(["1900-01-30", "2101-01-01", "2027-02-30", "2027-2-7", ""])("범위 밖이거나 틀린 날짜 %j 는 null 이다", (date) => {
    expect(solarToLunar(date)).toBeNull();
  });

  // 결과를 담아 두고 다시 쓰므로 받은 쪽이 고친 값이 다음 호출에 새면 안 된다.
  it("받은 결과를 고쳐도 다음 결과가 바뀌지 않는다", () => {
    const first = solarToLunar("2027-02-07");
    if (first) first.day = 99;
    expect(solarToLunar("2027-02-07")?.day).toBe(1);
  });

  it("손 없는 날은 음력 끝자리가 9 또는 0 인 날이다", () => {
    const days = Array.from({ length: 30 }, (_, i) => i + 1);
    expect(days.filter((day) => isSonFreeDay({ year: 2027, month: 1, day, leap: false }))).toEqual([
      9, 10, 19, 20, 29, 30,
    ]);
  });
});
