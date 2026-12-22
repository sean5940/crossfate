import { describe, expect, it } from "vitest";

import { computePillars, pillarBasisOf, sajuBirthPillars } from "../pillars";
import { computeSajuBirth } from "../saju";
import { monthPillar, yearPillar } from "../saju/ganzhi";

const text = (p: { stem: string; branch: string }) => `${p.stem}${p.branch}`;

describe("computePillars", () => {
  it("절입 시각과 같은 분이면 바뀐 뒤로 본다(2024 입춘 2024-02-04T17:27)", () => {
    expect(computePillars({ date: "2024-02-04", time: "17:26" }).year).toBe("계묘");
    expect(computePillars({ date: "2024-02-04", time: "17:27" }).year).toBe("갑진");
    expect(computePillars({ date: "2024-02-04", time: "17:26" }).month).toBe("을축");
    expect(computePillars({ date: "2024-02-04", time: "17:27" }).month).toBe("병인");
    expect(pillarBasisOf({ date: "2024-02-04", time: "17:27" })).toEqual({ year: "kasi", month: "kasi" });
  });

  it("출생 시각이 없으면 날짜 단위 계산 그대로이고 출처가 computed 다", () => {
    const input = { date: "2024-02-04" };
    expect(computePillars(input).year).toBe(text(yearPillar(2024, 2, 4, 540)));
    expect(computePillars(input).month).toBe(text(monthPillar(2024, 2, 4, 540)));
    expect(computePillars(input).hour).toBeNull();
    expect(pillarBasisOf(input)).toEqual({ year: "computed", month: "computed" });
  });

  it("표에 없는 해(1910·2050)는 날짜 단위 계산 그대로다", () => {
    for (const date of ["1910-02-05", "2050-02-04", "2050-06-05"]) {
      const [y, m, d] = date.split("-").map(Number) as [number, number, number];
      const input = { date, time: "12:00" };
      expect(computePillars(input).year, date).toBe(text(yearPillar(y, m, d, 540)));
      expect(computePillars(input).month, date).toBe(text(monthPillar(y, m, d, 540)));
      expect(pillarBasisOf(input), date).toEqual({ year: "computed", month: "computed" });
    }
  });

  it("1월생은 앞 해 소한을 기준으로 축월이고 연주는 앞 해다(1991-01-06T05:28 소한)", () => {
    expect(computePillars({ date: "1991-01-06", time: "05:27" })).toMatchObject({ year: "경오", month: "무자" });
    expect(computePillars({ date: "1991-01-06", time: "05:28" })).toMatchObject({ year: "경오", month: "기축" });
  });

  it("computeSajuBirth 의 기둥이 computePillars 와 같다", () => {
    for (const input of [
      { date: "1984-02-04", time: "03:15", gender: "male" as const },
      { date: "1990-05-15", time: "23:30" },
      { date: "1978-02-20" },
    ]) {
      const raw = computeSajuBirth(input).raw;
      expect({ year: text(raw.year), month: text(raw.month), day: text(raw.day), hour: raw.hour && text(raw.hour) }).toEqual(
        computePillars(input),
      );
      expect(sajuBirthPillars(input).month).toEqual(raw.month);
    }
  });

  it("다른 시간대 출생은 순간으로 견준다(뉴욕 2024-02-04 03:26 은 서울 17:26 과 같은 순간)", () => {
    const place = { country: "US", city: 5128581, name: "New York", tz: "America/New_York" };
    const ny = { date: "2024-02-04", time: "03:26", tzOffsetMinutes: -300, place };
    expect(computePillars(ny).year).toBe("계묘");
    expect(computePillars({ ...ny, time: "03:27" }).year).toBe("갑진");
  });

  it("서머타임 출생은 한 시간 걷은 표준시로 견준다(1987 망종 표 시각 06-06T14:19, 시계는 15:19)", () => {
    // 출생지가 비면 시차를 담지 않은 입력도 한국 서머타임 이력으로 읽는다.
    for (const dst of [{ tzOffsetMinutes: 600, dstMinutes: 60 }, { tzOffsetMinutes: 540 }, {}]) {
      const input = { date: "1987-06-06", ...dst };
      expect(computePillars({ ...input, time: "15:18" }).month).toBe("을사");
      expect(computePillars({ ...input, time: "15:19" }).month).toBe("병오");
    }
  });
});
