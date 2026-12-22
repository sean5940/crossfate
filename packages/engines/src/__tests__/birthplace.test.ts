import { describe, expect, it } from "vitest";

import { jdnToSolar, lunarToSolar } from "../lunar";
import { computeSaju, yearPillar } from "../saju";
import { termJdn } from "../solarTerms";
import { computeWestern } from "../western";

const NOW = new Date("2026-09-06T00:00:00+09:00");

describe("서머타임", () => {
  // 1987년 7월 서울은 서머타임이라 시계가 UTC+10 이었다.
  const summer = { date: "1987-07-15", time: "00:30", tzOffsetMinutes: 600, dstMinutes: 60 };
  // 그 순간 도쿄 시계는 전날 23시 30분이다. 도쿄는 서머타임이 없었다.
  const standard = {
    date: "1987-07-14",
    time: "23:30",
    tzOffsetMinutes: 540,
    place: { country: "JP", city: 1850147, name: "Tokyo", tz: "Asia/Tokyo" },
  };

  it("사주는 서머타임을 걷어 낸 표준시로 연·월·일주를 세운다", () => {
    const a = computeSaju(summer, NOW).raw;
    const b = computeSaju(standard, NOW).raw;
    expect([a.year, a.month, a.day]).toEqual([b.year, b.month, b.day]);
    expect(a.hour?.branch).toBe("자");
  });

  it("출생지가 비면 입력이 담은 시차를 읽지 않는다", () => {
    const { date, time } = summer;
    expect(computeSaju({ date, time }, NOW).raw).toEqual(computeSaju(summer, NOW).raw);
    expect(computeWestern({ date, time }).raw).toEqual(computeWestern(summer).raw);
  });

  it("서양 점성술은 같은 순간이면 같은 자리를 낸다", () => {
    const a = computeWestern(summer).raw;
    const b = computeWestern(standard).raw;
    expect(a.sun.longitude).toBeCloseTo(b.sun.longitude, 9);
    expect(a.moon.longitude).toBeCloseTo(b.moon.longitude, 9);
  });

  it("서머타임 값이 없으면 지금까지와 같다", () => {
    const base = { date: "1994-03-15", time: "07:20", tzOffsetMinutes: 540 };
    expect(computeSaju({ ...base, dstMinutes: 0 }, NOW).raw).toEqual(computeSaju(base, NOW).raw);
  });
});

describe("절기 날짜는 태어난 곳의 표준시로 가른다", () => {
  const years = Array.from({ length: 81 }, (_, i) => 1950 + i);

  it("서울과 뉴욕의 입춘 날짜는 같거나 서울이 하루 늦다", () => {
    const gaps = years.map((y) => termJdn(y, 0, 540) - termJdn(y, 0, -300));
    expect(new Set(gaps)).toEqual(new Set([0, 1]));
  });

  it("뉴욕에서 입춘이 든 날은 뉴욕 기준으로 새해 년주를 받는다", () => {
    const y = years.find((yr) => termJdn(yr, 0, 540) !== termJdn(yr, 0, -300))!;
    const ny = jdnToSolar(termJdn(y, 0, -300));

    const inNewYork = yearPillar(ny.year, ny.month, ny.day, -300);
    const inSeoul = yearPillar(ny.year, ny.month, ny.day, 540);
    expect(inNewYork).not.toEqual(inSeoul);
    expect(inNewYork).toEqual(yearPillar(ny.year, ny.month, ny.day + 1, 540));
  });
});

describe("음력은 달력을 쓰는 나라의 표준시로 가른다", () => {
  // 베트남은 1968년부터 UTC+7 로 음력을 짠다. 그해 설은 북쪽이 하루 빨랐다.
  it("1968년 설: UTC+7 은 1월 29일, UTC+8 은 1월 30일", () => {
    expect(lunarToSolar({ year: 1968, month: 1, day: 1, leap: false }, 420)).toEqual({
      year: 1968, month: 1, day: 29,
    });
    expect(lunarToSolar({ year: 1968, month: 1, day: 1, leap: false }, 480)).toEqual({
      year: 1968, month: 1, day: 30,
    });
  });

  // 1985년에는 동지가 든 달이 갈려서 베트남 설이 중국 설보다 한 달 빨랐다.
  it("1985년 설: UTC+7 은 1월 21일, UTC+8 은 2월 20일", () => {
    expect(lunarToSolar({ year: 1985, month: 1, day: 1, leap: false }, 420)).toEqual({
      year: 1985, month: 1, day: 21,
    });
    expect(lunarToSolar({ year: 1985, month: 1, day: 1, leap: false }, 480)).toEqual({
      year: 1985, month: 2, day: 20,
    });
  });
});
