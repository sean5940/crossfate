import { describe, expect, it } from "vitest";

import { ALL_CORRECTIONS, NO_CORRECTIONS, type CalcCorrection } from "../../corrections";
import { standardCivil } from "../../julian";
import { sajuBirthPillarsWith } from "../../saju/birth-pillars";
import { birthInstantWith, pillarClockWith, termClockWith } from "../clock";

const SEOUL = {
  place: { country: "KR", city: 1835848, name: "서울", tz: "Asia/Seoul" },
  lat: 37.566,
  lon: 126.978,
};
const TOKYO = {
  place: { country: "JP", city: 1850147, name: "Tokyo", tz: "Asia/Tokyo" },
  lat: 35.6895,
  lon: 139.6917,
  tzOffsetMinutes: 540,
};
/** 1987년 서머타임. 입력 화면이 시차 600분과 서머타임 60분을 담는다. */
const SUMMER = { date: "1987-07-15", time: "00:30", tzOffsetMinutes: 600, dstMinutes: 60 };
const only = (...names: CalcCorrection[]) => new Set(names);

describe("기둥 시계", () => {
  it("서울은 경도 평균태양시라 표준시보다 32분 남짓 늦다", () => {
    const clock = pillarClockWith({ date: "2000-01-01", time: "00:30", ...SEOUL }, ALL_CORRECTIONS)!;
    expect(clock).toMatchObject({ date: "1999-12-31", time: "23:57", basis: "mean_solar" });
    expect(clock.seconds).toBeCloseTo(54.72, 6);
    expect(clock.correctionMinutes).toBeCloseTo(-32.088, 6);
  });

  it("빈 출생지는 서머타임만 걷고 경도 보정을 하지 않는다", () => {
    expect(pillarClockWith(SUMMER, ALL_CORRECTIONS)).toEqual({
      date: "1987-07-14", time: "23:30", seconds: 0, basis: "standard", correctionMinutes: 0,
    });
  });

  it("해외 출생지는 갈래를 켜도 꺼도 입력 시각 그대로다", () => {
    const input = { date: "1987-07-15", time: "23:30", ...TOKYO };
    const legacy = { date: "1987-07-15", time: "23:30", seconds: 0, basis: "legacy", correctionMinutes: 0 };
    for (const corrections of [ALL_CORRECTIONS, NO_CORRECTIONS]) {
      expect(pillarClockWith(input, corrections)).toEqual(legacy);
      expect(birthInstantWith(input, corrections)?.basis).toBe("input_offset");
    }
    expect(sajuBirthPillarsWith(input, ALL_CORRECTIONS)).toEqual(sajuBirthPillarsWith(input, NO_CORRECTIONS));
  });

  it("출생 시각을 모르면 순간도 기둥 시계도 없다", () => {
    expect(birthInstantWith({ date: "2000-01-01" }, ALL_CORRECTIONS)).toBeNull();
    expect(pillarClockWith({ date: "2000-01-01" }, ALL_CORRECTIONS)).toBeNull();
  });
});

describe("갈래를 끈 시계", () => {
  it("모두 끄면 입력에서 서머타임만 걷은 옛 표준시다", () => {
    const { hour, minute, day } = standardCivil(SUMMER);
    expect(pillarClockWith({ ...SUMMER, ...SEOUL }, NO_CORRECTIONS)).toMatchObject({
      date: `1987-07-${day}`, time: `${hour}:${minute}`, basis: "legacy", correctionMinutes: 0,
    });
    expect(termClockWith(SUMMER, NO_CORRECTIONS)).toEqual({ civil: standardCivil(SUMMER), offset: 540 });
  });

  it("시계 이력만 켜면 시차를 담지 않은 입력도 서머타임을 걷는다", () => {
    const input = { date: "1987-07-15", time: "00:30", ...SEOUL };
    expect(pillarClockWith(input, only("clock_history"))).toMatchObject({ date: "1987-07-14", time: "23:30", basis: "standard" });
    expect(pillarClockWith(input, NO_CORRECTIONS)).toMatchObject({ date: "1987-07-15", time: "00:30", basis: "legacy" });
  });

  it("경도만 켜면 입력 시차로 낸 순간에 경도를 더한다", () => {
    const clock = pillarClockWith({ ...SUMMER, ...SEOUL }, only("longitude"))!;
    expect(clock).toMatchObject({ date: "1987-07-14", time: "22:57", basis: "mean_solar" });
  });
});

describe("절기와 견주는 시각", () => {
  it("UTC+8:30 을 쓰던 때의 출생은 UTC+9 로 옮긴다", () => {
    expect(termClockWith({ date: "1955-02-01", time: "23:40" }, ALL_CORRECTIONS)).toEqual({
      civil: { year: 1955, month: 2, day: 2, hour: 0, minute: 10 }, offset: 540,
    });
  });
});
