import { describe, expect, it } from "vitest";

import { julianDayNumber } from "../julian.js";
import { computeSaju, dayPillar, sajuYear, hourPillar } from "../saju/index.js";
import { computeThai, taksaChart, thaiBirthDay } from "../thai/index.js";
import { computeWestern, signFromLongitude, sunLongitude } from "../western/index.js";
import { computeNumerology, reduceNumber } from "../numerology/index.js";
import { julianDayUtc } from "../julian.js";

const FIXED_NOW = new Date("2026-09-06T00:00:00Z");

describe("율리우스일", () => {
  it("1900-01-01의 율리우스일은 2415021이다", () => {
    expect(julianDayNumber(1900, 1, 1)).toBe(2415021);
  });

  it("2000-01-01의 율리우스일은 2451545이다", () => {
    expect(julianDayNumber(2000, 1, 1)).toBe(2451545);
  });
});

describe("사주 간지", () => {
  // 만세력에서 확인 가능한 기준일들이다.
  it("1900-01-01은 갑술일이다", () => {
    expect(dayPillar(1900, 1, 1)).toEqual({ stem: "갑", branch: "술" });
  });

  it("2000-01-01은 무오일이다", () => {
    expect(dayPillar(2000, 1, 1)).toEqual({ stem: "무", branch: "오" });
  });

  it("입춘 전에 태어나면 전해로 친다", () => {
    expect(sajuYear(2000, 2, 3)).toBe(1999);
    expect(sajuYear(2000, 2, 5)).toBe(2000);
    expect(sajuYear(2000, 1, 20)).toBe(1999);
  });

  it("갑일의 자시는 갑자시다", () => {
    // 오서둔: 갑기일은 갑자시에서 시작한다.
    expect(hourPillar("갑", 23)).toEqual({ stem: "갑", branch: "자" });
    expect(hourPillar("갑", 0)).toEqual({ stem: "갑", branch: "자" });
    expect(hourPillar("갑", 1)).toEqual({ stem: "을", branch: "축" });
  });

  it("일간 자신은 십신 집계에 들어가지 않는다", () => {
    const r = computeSaju({ date: "1994-03-15", time: "07:20" }, FIXED_NOW);
    const total = Object.values(r.raw.tenGods).reduce((a, b) => a + b, 0);
    // 여덟 글자에서 일간 하나를 뺀 일곱 개가 집계된다.
    expect(total).toBe(7);
  });

  it("시각을 모르면 시주가 없고 여섯 글자만 집계된다", () => {
    const r = computeSaju({ date: "1994-03-15" }, FIXED_NOW);
    expect(r.raw.hour).toBeNull();
    expect(r.raw.hasHour).toBe(false);
    const total = Object.values(r.raw.tenGods).reduce((a, b) => a + b, 0);
    expect(total).toBe(5);
  });
});

describe("태국 점성술", () => {
  it("1900-01-01은 월요일이다", () => {
    expect(thaiBirthDay({ date: "1900-01-01" })).toBe("mon");
  });

  it("2000-01-01은 토요일이다", () => {
    expect(thaiBirthDay({ date: "2000-01-01" })).toBe("sat");
  });

  it("수요일 밤에 태어나면 라후가 지배하는 요일로 본다", () => {
    // 2000-01-05는 수요일이다.
    expect(thaiBirthDay({ date: "2000-01-05", time: "10:00" })).toBe("wed");
    expect(thaiBirthDay({ date: "2000-01-05", time: "20:00" })).toBe("wedNight");
    expect(thaiBirthDay({ date: "2000-01-05", time: "03:00" })).toBe("wedNight");
  });

  it("시각을 모르는 수요일생은 낮으로 둔다", () => {
    expect(thaiBirthDay({ date: "2000-01-05" })).toBe("wed");
  });

  it("타크사는 태어난 요일을 보리완 자리에 두고 여덟 궁을 채운다", () => {
    const chart = taksaChart("sun");
    expect(chart).toHaveLength(8);
    expect(chart[0]!.house).toBe("boriwan");
    expect(chart[0]!.day.key).toBe("sun");
    // 여덟 궁에 여덟 요일이 겹치지 않고 하나씩 들어간다.
    expect(new Set(chart.map((c) => c.day.key)).size).toBe(8);
  });

  it("태국 12지는 2020년이 쥐해다", () => {
    expect(computeThai({ date: "2020-06-01" }).raw.zodiac.ko).toBe("쥐해");
    expect(computeThai({ date: "2021-06-01" }).raw.zodiac.ko).toBe("소해");
    expect(computeThai({ date: "2019-06-01" }).raw.zodiac.ko).toBe("돼지해");
  });

  it("불기는 서기에 543을 더한다", () => {
    expect(computeThai({ date: "1994-03-15" }).raw.buddhistYear).toBe(2537);
  });
});

describe("서양 점성술", () => {
  it("춘분 무렵 태양은 양자리 첫머리에 있다", () => {
    const jd = julianDayUtc({ date: "2000-03-21", time: "12:00", tzOffsetMinutes: 0 });
    const lon = sunLongitude(jd);
    // 0도 근처이거나 360도 근처다.
    const near = Math.min(lon, 360 - lon);
    expect(near).toBeLessThan(2);
  });

  it("하지 무렵 태양은 게자리 첫머리에 있다", () => {
    const jd = julianDayUtc({ date: "2000-06-21", time: "12:00", tzOffsetMinutes: 0 });
    expect(signFromLongitude(sunLongitude(jd)).ko).toBe("게자리");
  });

  it("별자리 경계는 30도마다 갈린다", () => {
    expect(signFromLongitude(0).ko).toBe("양자리");
    expect(signFromLongitude(29.9).ko).toBe("양자리");
    expect(signFromLongitude(30).ko).toBe("황소자리");
    expect(signFromLongitude(359.9).ko).toBe("물고기자리");
  });

  it("출생 시각이 없으면 상승궁을 내지 않는다", () => {
    const r = computeWestern({ date: "1994-03-15" });
    expect(r.raw.asc).toBeNull();
    expect(r.raw.hasAsc).toBe(false);
    // 상승궁이 빠지면 원소 집계도 둘뿐이다.
    const total = Object.values(r.raw.elements).reduce((a, b) => a + b, 0);
    expect(total).toBe(2);
  });

  it("출생 시각이 있으면 상승궁까지 세 요소를 센다", () => {
    const r = computeWestern({
      date: "1994-03-15",
      time: "07:20",
      lat: 37.5665,
      lon: 126.978,
      tzOffsetMinutes: 540,
    });
    expect(r.raw.asc).not.toBeNull();
    const total = Object.values(r.raw.elements).reduce((a, b) => a + b, 0);
    expect(total).toBe(3);
  });

  it("네 시간 뒤에 태어나면 상승궁이 달라진다", () => {
    const base = { date: "1994-03-15", lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };
    const a = computeWestern({ ...base, time: "07:20" }).raw.asc!;
    const b = computeWestern({ ...base, time: "11:20" }).raw.asc!;
    expect(a.sign.ko).not.toBe(b.sign.ko);
  });
});

describe("수비학", () => {
  it("자릿수를 반복해 더하되 마스터 넘버에서 멈춘다", () => {
    expect(reduceNumber(32)).toBe(5);
    expect(reduceNumber(19)).toBe(1);
    expect(reduceNumber(11)).toBe(11);
    expect(reduceNumber(22)).toBe(22);
    expect(reduceNumber(33)).toBe(33);
    expect(reduceNumber(29)).toBe(11);
  });

  it("1994-03-15의 생명수는 5다", () => {
    // 1+9+9+4+3+1+5 = 32, 3+2 = 5
    const r = computeNumerology({ date: "1994-03-15" }, FIXED_NOW);
    expect(r.raw.lifePath.n).toBe(5);
  });

  it("재능수는 태어난 날짜만 줄인다", () => {
    const r = computeNumerology({ date: "1994-03-15" }, FIXED_NOW);
    expect(r.raw.birthday.n).toBe(6);
  });
});

describe("결정론", () => {
  it("같은 입력이면 언제 돌려도 같은 결과가 나온다", () => {
    const input = {
      date: "1994-03-15",
      time: "07:20",
      lat: 37.5665,
      lon: 126.978,
      tzOffsetMinutes: 540,
    };
    const a = JSON.stringify(computeSaju(input, FIXED_NOW));
    const b = JSON.stringify(computeSaju(input, FIXED_NOW));
    expect(a).toBe(b);
  });
});
