import { describe, expect, it } from "vitest";

import { julianDayNumber } from "../julian";
import { computeSaju, dayPillar, sajuYear, hourPillar, luckDirection } from "../saju/index";
import { THAI_DAYS, computeThai, taksaChart, thaiBirthDay } from "../thai/index";
import { BRANCHES, BRANCH_MAIN_STEM, STEMS, branchTenGod, stemElement, stemPolarity } from "../saju/ganzhi";
import { tenGod } from "../saju/tenGods";
import { moonLongitude } from "../western/astro";
import { computeWestern, signFromLongitude, sunLongitude } from "../western/index";
import { computeNumerology, reduceNumber } from "../numerology/index";
import { julianDayUtc } from "../julian";

const FIXED_NOW = new Date("2026-09-06T00:00:00+09:00");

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

  it("지지의 음양은 정기 천간을 따른다", () => {
    // 자·사·오·해는 순번의 음양과 정기의 음양이 다르다.
    expect(branchTenGod("갑", "자")).toBe("정인");
    expect(branchTenGod("갑", "사")).toBe("식신");
    expect(branchTenGod("갑", "오")).toBe("상관");
    expect(branchTenGod("갑", "해")).toBe("편인");
    for (const stem of STEMS) {
      for (const branch of BRANCHES) {
        const main = BRANCH_MAIN_STEM[branch];
        const expected = tenGod(stemElement(stem), stemPolarity(stem), stemElement(main), stemPolarity(main));
        expect(branchTenGod(stem, branch), `${stem}${branch}`).toBe(expected);
      }
    }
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

describe("대운", () => {
  it("양의 해에 난 남자는 순행, 여자는 역행이다", () => {
    // 1994년은 갑술년이라 년간 갑이 양이다.
    expect(luckDirection("갑", "male")).toBe(1);
    expect(luckDirection("갑", "female")).toBe(-1);
  });

  it("음의 해에 난 남자는 역행, 여자는 순행이다", () => {
    expect(luckDirection("을", "male")).toBe(-1);
    expect(luckDirection("을", "female")).toBe(1);
  });

  it("성별을 주지 않으면 대운을 내지 않는다", () => {
    const r = computeSaju({ date: "1994-03-15", time: "07:20" }, FIXED_NOW);
    expect(r.raw.luck).toBeNull();
    expect(r.raw.currentLuck).toBeNull();
  });

  it("성별을 주면 대운이 나온다", () => {
    const r = computeSaju(
      { date: "1994-03-15", time: "07:20", gender: "male" },
      FIXED_NOW,
    );
    expect(r.raw.luck).not.toBeNull();
    expect(r.raw.luck).toHaveLength(8);
  });

  it("대운은 열 살 단위로 이어지고 겹치지 않는다", () => {
    const r = computeSaju({ date: "1994-03-15", gender: "female" }, FIXED_NOW);
    const luck = r.raw.luck!;
    for (let i = 1; i < luck.length; i += 1) {
      expect(luck[i]!.fromAge).toBe(luck[i - 1]!.toAge + 1);
      expect(luck[i]!.toAge - luck[i]!.fromAge).toBe(9);
    }
  });

  it("대운 시작 나이는 한 살 이상이다", () => {
    for (const date of ["1994-02-05", "1994-03-15", "1994-12-31", "2000-01-03"]) {
      for (const gender of ["male", "female"] as const) {
        const r = computeSaju({ date, gender }, FIXED_NOW);
        expect(r.raw.luck![0]!.fromAge, `${date} ${gender}`).toBeGreaterThanOrEqual(1);
        expect(r.raw.luck![0]!.fromAge, `${date} ${gender}`).toBeLessThanOrEqual(10);
      }
    }
  });

  it("남녀는 대운이 반대 방향으로 흐른다", () => {
    const m = computeSaju({ date: "1994-03-15", gender: "male" }, FIXED_NOW);
    const f = computeSaju({ date: "1994-03-15", gender: "female" }, FIXED_NOW);
    expect(m.raw.luck![0]!.pillar).not.toEqual(f.raw.luck![0]!.pillar);
  });

  it("지금 지나는 대운을 찾아낸다", () => {
    const r = computeSaju({ date: "1994-03-15", gender: "male" }, FIXED_NOW);
    const now = r.raw.currentLuck!;
    expect(now).not.toBeNull();
    expect(now.age).toBeGreaterThanOrEqual(now.fromAge);
    expect(now.age).toBeLessThanOrEqual(now.toAge);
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
    // 태국식 하루는 06:00 에 시작한다. 수요일 새벽은 아직 화요일이고 목요일 새벽은 아직 수요일 밤이다.
    expect(thaiBirthDay({ date: "2000-01-05", time: "03:00" })).toBe("tue");
    expect(thaiBirthDay({ date: "2000-01-06", time: "05:59" })).toBe("wedNight");
    expect(thaiBirthDay({ date: "2000-01-06", time: "06:00" })).toBe("thu");
  });

  it("새벽에 태어나면 전날 요일로 센다", () => {
    // 2000-01-02는 일요일이고 전날은 해를 넘긴 달의 토요일이다.
    expect(thaiBirthDay({ date: "2000-01-02", time: "05:59" })).toBe("sat");
    expect(thaiBirthDay({ date: "2000-01-02", time: "06:00" })).toBe("sun");
    expect(thaiBirthDay({ date: "2000-01-01", time: "00:00" })).toBe("fri");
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

  // 태국어 위키백과 「นพเคราะห์」 가 행성신마다 적은 방향과 힘의 수다.
  it.each([
    ["sun", "북동", 6],
    ["mon", "동", 15],
    ["tue", "남동", 8],
    ["wed", "남", 17],
    ["sat", "남서", 10],
    ["thu", "정서", 19],
    ["wedNight", "북서", 12],
    ["fri", "북", 21],
  ] as const)("%s 의 방향은 %s 이고 행운의 수는 %i 이다", (key, direction, luckyNumber) => {
    expect(THAI_DAYS[key]).toMatchObject({ direction, luckyNumber });
  });

  // 요일마다 깔라끼니에 오는 요일은 mutelism.com 「กาลกิณี」 표에서, 피할 색은 Thairath 기사에서 옮겼다.
  it.each([
    ["sun", "fri", "하늘색·파랑"],
    ["mon", "sun", "빨강"],
    ["tue", "mon", "노랑·흰색"],
    ["wed", "tue", "분홍"],
    ["wedNight", "thu", "주황"],
    ["thu", "sat", "보라·검정"],
    ["fri", "wedNight", "회색·검정"],
    ["sat", "wed", "초록"],
  ] as const)("%s 의 깔라끼니에는 %s 이 오고 피할 색은 %s 이다", (key, kalakini, avoidColor) => {
    const last = taksaChart(key).at(-1)!;
    expect([last.house, last.day.key]).toEqual(["kalakini", kalakini]);
    expect(THAI_DAYS[key].avoidColor).toBe(avoidColor);
    expect(avoidColor.split("·")).toContain(last.day.color);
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

  it("달 황경은 Meeus 47.a 예제와 0.5도 안에서 같다", () => {
    // 1992-04-12 0h TD 의 겉보기 황경 133.167265도(Meeus, Astronomical Algorithms 2판 47장 예제 47.a).
    const jd = julianDayUtc({ date: "1992-04-12", time: "00:00", tzOffsetMinutes: 0 });
    expect(Math.abs(moonLongitude(jd) - 133.167265)).toBeLessThan(0.5);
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
