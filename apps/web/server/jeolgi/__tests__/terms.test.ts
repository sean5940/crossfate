/** 절기 시각과 남은 날수다. 기대값은 한국천문연구원 달력자료 세 해의 표와 월력요항에서 손으로 옮겼다. */
import { describe, expect, it } from "vitest";

import { hasTableYear, jieEntry, JIE_TERM_ORDER, sunLongitude } from "@crossfate/engines";

import { CALENDAR_2027 } from "@/content/calendar";

import { countedDays, dongjiLunar, FULL_YEARS, gapRange, sajuAt, sajuMonths, tableYear, termNow, TERMS, termIn, yearTerms } from "../terms";

const KEYS = "sohan daehan ipchun usu gyeongchip chunbun cheongmyeong gogu ipha soman mangjong haji soseo daeseo ipchu cheoseo baengno chubun hallo sanggang ipdong soseol daeseol dongji".split(" ");

/** 천문연 값 72개다. 달/날 시:분을 달력 차례로 적었다. */
const KASI: Readonly<Record<number, string>> = {
  2026: "1/5 17:23, 1/20 10:45, 2/4 05:02, 2/19 00:52, 3/5 22:59, 3/20 23:46, 4/5 03:40, 4/20 10:39, 5/5 20:49, 5/21 09:37, 6/6 00:48, 6/21 17:25, 7/7 10:57, 7/23 04:13, 8/7 20:43, 8/23 11:19, 9/7 23:41, 9/23 09:05, 10/8 15:29, 10/23 18:38, 11/7 18:52, 11/22 16:23, 12/7 11:53, 12/22 05:50",
  2027: "1/5 23:10, 1/20 16:30, 2/4 10:46, 2/19 06:33, 3/6 04:40, 3/21 05:25, 4/5 09:17, 4/20 16:18, 5/6 02:25, 5/21 15:18, 6/6 06:26, 6/21 23:11, 7/7 16:37, 7/23 10:05, 8/8 02:27, 8/23 17:14, 9/8 05:28, 9/23 15:02, 10/8 21:17, 10/24 00:33, 11/8 00:39, 11/22 22:16, 12/7 17:38, 12/22 11:42",
  2028: "1/6 04:55, 1/20 22:22, 2/4 16:31, 2/19 12:26, 3/5 10:25, 3/20 11:17, 4/4 15:03, 4/19 22:09, 5/5 08:12, 5/20 21:10, 6/5 12:16, 6/21 05:02, 7/6 22:30, 7/22 15:54, 8/7 08:21, 8/22 23:01, 9/7 11:22, 9/22 20:45, 10/8 03:09, 10/23 06:13, 11/7 06:27, 11/22 03:54, 12/6 23:25, 12/21 17:20",
};

const kasi = Object.entries(KASI).flatMap(([year, line]) =>
  line.split(", ").map((text, index) => {
    const [date = "", time = ""] = text.split(" ");
    const [month = "", day = ""] = date.split("/");
    return { year: Number(year), index, key: KEYS[index] ?? "", at: `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${time}` };
  }),
);

/** 한국 시각으로 적은 때다. */
const kst = (at: string) => Date.parse(`${at}:00+09:00`);

describe("절기 시각", () => {
  it("화면이 읽는 값은 천문연 값과 분까지 같다", () => {
    expect(kasi).toHaveLength(72);
    const known = new Map(kasi.map(({ year, key, at }) => [`${year}:${key}`, at]));
    expect(TERMS).toHaveLength(2 + 24 + 24);
    for (const { key, at } of TERMS) expect(at, key).toBe(known.get(`${at.slice(0, 4)}:${key}`));
    for (const { year, terms } of FULL_YEARS) expect(terms.map(({ key }) => key), String(year)).toEqual(KEYS);
    expect(TERMS.map(({ ms }) => ms)).toEqual([...TERMS.map(({ ms }) => ms)].sort((a, b) => a - b));
  });

  // 옮겨 적다 틀린 값을 잡는다. 해는 한 시간에 0.04도쯤 움직이므로 0.02도는 반 시간쯤이다.
  it("72개 모두 해가 그 절기의 자리에 있는 때다", () => {
    for (const { at, index, key } of kasi) {
      const away = sunLongitude(kst(at) / 86_400_000 + 2_440_587.5) - (285 + index * 15);
      expect(Math.abs(((away % 360) + 540) % 360 - 180), `${at} ${key}`).toBeLessThan(0.02);
    }
  });

  it("2027년 열두 절은 엔진이 기둥을 가르는 시각과 분까지 같다", () => {
    // 엔진은 입춘에 해를 시작해서 1월의 소한을 앞 해의 끝에 둔다.
    for (const term of JIE_TERM_ORDER) {
      expect(jieEntry(term === "sohan" ? 2026 : 2027, term), term).toEqual({ at: new Date(termIn(2027, term)?.ms ?? 0), basis: "kasi" });
    }
  });
});

describe("다가올 절기", () => {
  it.each([
    ["2026-12-25T22:00", "days", "sohan", 11, "dongji", 3],
    ["2027-01-03T12:00", "days", "sohan", 2, "dongji", 12],
    ["2027-01-03T23:59", "days", "sohan", 2, "dongji", 12],
    ["2027-01-04T00:00", "tomorrow", "sohan", 1, "dongji", 13],
    ["2027-01-04T23:59", "tomorrow", "sohan", 1, "dongji", 13],
    ["2027-01-05T00:00", "today_before", "sohan", 0, "dongji", 14],
    ["2027-01-05T23:09", "today_before", "sohan", 0, "dongji", 14],
    ["2027-01-05T23:10", "today_after", "sohan", 0, "dongji", 14],
    ["2027-01-05T23:59", "today_after", "sohan", 0, "dongji", 14],
    ["2027-01-06T00:00", "days", "daehan", 14, "sohan", 1],
    ["2027-01-10T12:00", "days", "daehan", 10, "sohan", 5],
    ["2027-02-04T10:45", "today_before", "ipchun", 0, "daehan", 15],
    ["2027-02-04T10:46", "today_after", "ipchun", 0, "daehan", 15],
    ["2027-10-23T23:59", "tomorrow", "sanggang", 1, "hallo", 15],
    ["2027-10-24T00:32", "today_before", "sanggang", 0, "hallo", 16],
    ["2027-10-24T00:33", "today_after", "sanggang", 0, "hallo", 16],
    ["2027-12-31T23:59", "days", "sohan", 6, "dongji", 9],
    ["2028-01-01T00:00", "days", "sohan", 5, "dongji", 10],
    ["2028-11-22T12:00", "today_after", "soseol", 0, "ipdong", 15],
    ["2028-12-21T17:19", "today_before", "dongji", 0, "daeseol", 15],
    ["2028-12-21T23:59", "today_after", "dongji", 0, "daeseol", 15],
  ] as const)("%s 에는 %s, %s 까지 %i일, %s 부터 %i일", (at, state, term, daysLeft, last, daysSince) => {
    const now = termNow(kst(at));
    expect({ ...now, term: now.term?.key, last: now.last?.key }).toEqual({ state, term, daysLeft, last, daysSince });
  });

  it.each(["2028-12-22T00:00", "2029-01-05T12:00", "2031-07-01T12:00"])("자료가 끝난 %s 에도 던지지 않는다", (at) => {
    const now = termNow(kst(at));
    expect(now).toMatchObject({ state: "none", term: null, daysLeft: 0 });
    expect(now.last?.key).toBe("dongji");
    expect(now.daysSince).toBeGreaterThan(0);
  });

  it("자료가 시작되기 전에는 지나온 절기를 비운다", () => {
    expect(termNow(kst("2026-12-01T12:00"))).toMatchObject({ state: "days", last: null, daysSince: 0 });
  });
});

describe("표의 해", () => {
  it.each([
    ["2026-12-25T22:00", 2027],
    ["2026-12-29T12:00", 2027],
    ["2027-11-01T00:00", 2027],
    ["2027-12-22T00:00", 2027],
    ["2027-12-22T23:59", 2027],
    ["2027-12-23T00:00", 2028],
    ["2028-01-01T00:00", 2028],
    ["2028-12-21T23:59", 2028],
    ["2028-12-22T00:00", 2028],
    ["2030-06-01T12:00", 2028],
  ])("%s 에는 %i년이다", (at, year) => {
    expect(tableYear(kst(at)).year).toBe(year);
  });
});

describe("사주의 달", () => {
  const year2027 = yearTerms(2027)!;

  it("2027년에는 열두 절이 달을 열고 입춘에 해도 바뀐다", () => {
    const months = sajuMonths(year2027);
    expect(months?.filter((one) => one !== null).map(({ month }) => month)).toEqual("신축 임인 계묘 갑진 을사 병오 정미 무신 기유 경술 신해 임자".split(" "));
    expect(months?.flatMap((one, index) => (one?.year ? [[year2027.terms[index]?.key, one.year]] : []))).toEqual([["ipchun", "정미"]]);
  });

  it("달은 절기가 드는 분에 바뀌고 나머지 열둘에서는 바뀌지 않는다", () => {
    year2027.terms.forEach(({ at, ms, key }, index) => {
      const before = new Date(ms - 60_000 + 9 * 3_600_000).toISOString().slice(0, 16);
      expect(sajuAt(before).month === sajuAt(at).month, key).toBe(index % 2 !== 0);
    });
    expect(sajuAt("2027-02-04T10:45").year).toBe("병오");
  });

  it("엔진 절기 표에 공식 값이 없는 해에는 칸을 내지 않는다", () => {
    for (const one of FULL_YEARS) expect(sajuMonths(one) !== null, String(one.year)).toBe(hasTableYear(one.year - 1) && hasTableYear(one.year));
    expect(sajuMonths(year2027)).toHaveLength(24);
    expect(sajuMonths(yearTerms(2028)!)).toBeNull();
  });
});

describe("절기를 기준으로 세는 날", () => {
  it("2027년 값이 월력요항에서 옮긴 달력 자료와 같다", () => {
    const folk = Object.fromEntries(CALENDAR_2027.folk.map(({ key, date }) => [key, date]));
    expect(countedDays(yearTerms(2027)!)).toEqual({
      hansik: folk.hansik,
      chobok: folk.chobok,
      jungbok: folk.jungbok,
      malbok: folk.malbok,
      singugan: { from: "2027-01-25", to: "2027-02-01" },
    });
    expect((Date.parse("2027-04-06") - Date.parse("2026-12-22")) / 86_400_000).toBe(105);
  });

  it("2028년 한식은 4월 5일이다", () => {
    expect(countedDays(yearTerms(2028)!).hansik).toBe("2028-04-05");
  });

  it("2027년 절기 사이는 14일 17시간에서 15일 17시간까지다", () => {
    expect(gapRange(yearTerms(2027)!)).toEqual({ shortest: { days: 14, hours: 17 }, longest: { days: 15, hours: 17 } });
  });

  it("2027년 동지는 음력 11월 25일이라 노동지다", () => {
    expect(dongjiLunar(yearTerms(2027)!)).toEqual({ month: 11, day: 25, kind: "late" });
  });
});
