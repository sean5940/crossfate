// @vitest-environment node
/**
 * 날짜 기대값 표와 짝 픽스처 도우미가 계획대로 서는지 확인한다.
 * 기대값은 모두 손으로 계산한 상수이고 도우미 함수가 낸 값을 되읽지 않는다.
 */

import { describe, expect, it } from "vitest";

import { withTimeZone } from "../open-to-unlock/support/timezone";

import { DAY_TABLE, JDN_2026_10_12, PAIR_X_WEEKS, ganzhiName, julianDayNumber, kstAt, weekdayOf, ymdAddDays } from "./support/dates";
import { FIXTURE_PAIRS, PAIR_X, PAIR_X_Y, fixturePairSource } from "./support/pairs";

describe("env: 짝 픽스처", () => {
  it("env: FIXTURE_PAIRS 는 짝 열일곱이다", () => {
    expect(FIXTURE_PAIRS).toHaveLength(17);
  });

  it("env: 궁합 id 는 m-fc-x 와 m-fc-p01 에서 m-fc-p16 까지 열일곱 개가 서로 다르다", () => {
    const ids = FIXTURE_PAIRS.map((entry) => entry.matchId);

    const expected = ["m-fc-x", ...Array.from({ length: 16 }, (_, index) => `m-fc-p${String(index + 1).padStart(2, "0")}`)];
    expect(ids).toEqual(expected);
    expect(new Set(ids).size).toBe(17);
  });

  it("env: 2월 29일생 짝은 정확히 하나이고 a 는 2000-02-29 일간 4, b 는 1996-02-29 일간 9 이다", () => {
    const leapPairs = FIXTURE_PAIRS.filter(({ pair }) =>
      [pair.a, pair.b].some((who) => who.birth.month === 2 && who.birth.day === 29),
    );

    expect(leapPairs).toHaveLength(1);
    expect(leapPairs[0]?.pair.a).toEqual({ birth: { year: 2000, month: 2, day: 29 }, dayMaster: 4 });
    expect(leapPairs[0]?.pair.b).toEqual({ birth: { year: 1996, month: 2, day: 29 }, dayMaster: 9 });
  });

  it("env: PAIR_X 는 1995-03-04 갑과 1997-11-28 정이고 같은 두 사람의 m-fc-y 가 따로 있다", () => {
    expect(PAIR_X.pair.a).toEqual({ birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 });
    expect(PAIR_X.pair.b).toEqual({ birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 });
    expect(PAIR_X_Y.matchId).toBe("m-fc-y");
    expect(PAIR_X_Y.pair).toEqual(PAIR_X.pair);
  });

  // 손계산: 1990-01-01 + 369일 = 1991-01-05, 1992-06-15 + 477일 = 1993-10-05, 1993-12-31 - 244일 = 1993-05-01
  it("env: 41i 일·53i 일을 더한 마지막 생년월일과 61k 일을 뺀 마지막 생년월일이 손계산과 같다", () => {
    const p10 = FIXTURE_PAIRS[10]?.pair;
    const p15 = FIXTURE_PAIRS[15]?.pair;

    expect(p10?.a.birth).toEqual({ year: 1991, month: 1, day: 5 });
    expect(p10?.b.birth).toEqual({ year: 1993, month: 10, day: 5 });
    expect(p10?.a.dayMaster).toBe(9);
    expect(p10?.b.dayMaster).toBe(2);
    expect(p15?.b.birth).toEqual({ year: 1993, month: 5, day: 1 });
    expect(p15?.a.dayMaster).toBe(8);
    expect(p15?.b.dayMaster).toBe(8);
  });

  it("env: 지운 결과로 표시한 궁합 id 와 결과 id 는 null 이고 표시하지 않은 쪽은 값이 나온다", async () => {
    const source = fixturePairSource({ missing: ["r-x", "m-fc-p03"] });

    expect(await source.person("r-x")).toBeNull();
    expect(await source.subAxes("r-x")).toBeNull();
    expect(await source.pair("m-fc-p03")).toBeNull();
    expect(await source.pair("m-fc-x")).toEqual(PAIR_X.pair);
    expect(await fixturePairSource().person("r-x")).toEqual(PAIR_X.pair.a);
  });
});

describe("env: 날짜 기대값 표", () => {
  it("env: 2026-10-12 의 JDN 은 2461326 이고 월요일이며 2026-10-18 은 일요일이다", () => {
    expect(JDN_2026_10_12).toBe(2461326);
    expect(julianDayNumber("2026-10-12")).toBe(2461326);
    expect(weekdayOf("2026-10-12")).toBe(1);
    expect(weekdayOf("2026-10-18")).toBe(0);
  });

  it("env: 표 일곱 행의 날짜가 이어지고 순번이 (JDN + 49) mod 60 이며 일진 이름이 순번과 맞는다", () => {
    expect(DAY_TABLE).toHaveLength(7);
    DAY_TABLE.forEach((row, offset) => {
      expect(row.date).toBe(ymdAddDays("2026-10-12", offset));
      expect(row.index).toBe((julianDayNumber(row.date) + 49) % 60);
      expect(row.ganzhi).toBe(ganzhiName(row.index));
    });
  });

  it("env: 2026-10-12 주와 2026-10-19 주의 주 번호가 41, 42 이고 판 번호가 0, 1 이다", () => {
    expect(PAIR_X_WEEKS["2026-10-12"]).toMatchObject({ weekNumber: 41, pool: 0, weekOrdinal: 2962 });
    expect(PAIR_X_WEEKS["2026-10-19"]).toMatchObject({ weekNumber: 42, pool: 1, weekOrdinal: 2963 });
  });

  it("env: kstAt 이 만든 월요일 0시 KST 는 전날 15:00 UTC 이다", () => {
    expect(kstAt("2026-10-12", "00:00:00").toISOString()).toBe("2026-10-11T15:00:00.000Z");
    expect(kstAt("2026-10-14").toISOString()).toBe("2026-10-14T03:00:00.000Z");
  });

  it("env: 윤일을 지나는 날 더하기가 윤년에 하루를 더 센다", () => {
    expect(ymdAddDays("2000-02-28", 1)).toBe("2000-02-29");
    expect(ymdAddDays("2000-02-29", 1)).toBe("2000-03-01");
    expect(ymdAddDays("2001-02-28", 1)).toBe("2001-03-01");
    expect(ymdAddDays("2026-10-12", -1)).toBe("2026-10-11");
  });

  it("env: TZ 가 UTC, Asia/Seoul, America/Los_Angeles 어느 쪽이든 날짜 산술과 요일 값이 같다", async () => {
    const read = () => ({
      added: ymdAddDays("1992-06-15", 53 * 9),
      jdn: julianDayNumber("2026-10-12"),
      weekday: weekdayOf("2026-10-12"),
      back: ymdAddDays("2000-03-01", -1),
      instant: kstAt("2026-10-12", "00:00:00").toISOString(),
    });

    const seoul = await withTimeZone("Asia/Seoul", read);
    const utc = await withTimeZone("UTC", read);
    const losAngeles = await withTimeZone("America/Los_Angeles", read);

    expect(utc).toEqual(seoul);
    expect(losAngeles).toEqual(seoul);
    expect(seoul.added).toBe("1993-10-05");
    expect(seoul.back).toBe("2000-02-29");
  });
});
