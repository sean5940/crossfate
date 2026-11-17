import { describe, expect, it } from "vitest";

import { ZI_HOUR_RULE } from "../pillars";
import { computeSajuBirth } from "../saju/index";
import { dayPillar } from "../saju/ganzhi";

describe("zi hour rule matches engine behavior", () => {
  it("5월 15일 23시 30분 출생의 일주가 ZI_HOUR_RULE 이 말하는 날의 일주다", () => {
    const raw = computeSajuBirth({ date: "1990-05-15", time: "23:30" }).raw;

    const expected =
      ZI_HOUR_RULE === "day_changes_at_23" ? dayPillar(1990, 5, 16) : dayPillar(1990, 5, 15);
    expect(raw.day).toEqual(expected);
  });

  it("5월 16일 0시 30분 출생의 일주는 16일의 일주다", () => {
    const raw = computeSajuBirth({ date: "1990-05-16", time: "00:30" }).raw;

    expect(raw.day).toEqual(dayPillar(1990, 5, 16));
  });

  it("23시 30분 출생의 시주는 일주 일간의 자시다", () => {
    const raw = computeSajuBirth({ date: "1990-05-15", time: "23:30" }).raw;

    // 갑기일은 갑자시에서 시작하고 일간이 하나 넘어갈 때마다 시간이 둘씩 간다.
    const stems = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
    const dayStemIndex = stems.indexOf(raw.day.stem);
    expect(raw.hour).toEqual({ stem: stems[(dayStemIndex % 5) * 2], branch: "자" });
  });
});
