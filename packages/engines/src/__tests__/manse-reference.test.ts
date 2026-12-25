import { describe, expect, it } from "vitest";

import { computeManseTable } from "../date-tools";
import type { BirthInput } from "../types";

/**
 * 만세력이 갈리기 쉬운 자리의 기준값 서른 가지다. 값은 2026-12-25 에 엔진을 쓰지 않고 따로 냈다.
 * - 연주·월주: 천문연구원 절입 시각과 태어난 순간을 같은 시간대로 옮겨 견주고, 월간은 오호둔으로 센다.
 * - 일주: 율리우스 날수로 센다. 천문연구원 일진 자료에 그날이 있는 줄은 그 값과도 같다.
 * - 시주: 서머타임을 빼고 경도 1도에 4분씩 옮긴 시각으로 오서둔을 센다. 밤 11시부터는 다음 날 자시다.
 *
 * `from` 이 있는 줄은 공개 쪽에 적힌 풀이 보기와도 같다. 그 쪽의 규칙(자정에 날이 바뀌고 밤 11시부터 시만 다음 날)이 우리와 같은 줄만 옮겼다.
 */
interface Row {
  at: `${string} ${string}`;
  place?: Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "dstMinutes" | "place">;
  expected: string;
  from?: string;
}

function city(country: string, id: number, name: string, tz: string, lat: number, lon: number, clock?: readonly [offset: number, dst: number]): Row["place"] {
  return {
    lat,
    lon,
    place: { country, city: id, name, tz },
    // 한국은 옛 표준시와 서머타임을 엔진이 스스로 찾는다.
    ...(clock ? { tzOffsetMinutes: clock[0], dstMinutes: clock[1] } : {}),
  };
}

const SEOUL = city("KR", 1835848, "Seoul", "Asia/Seoul", 37.566, 126.9784);
const BUSAN = city("KR", 1838524, "Busan", "Asia/Seoul", 35.10278, 129.04028);
const TOKYO = city("JP", 1850147, "Tokyo", "Asia/Tokyo", 35.6895, 139.69171, [540, 0]);
const TAIPEI = city("TW", 1668341, "Taipei", "Asia/Taipei", 25.05306, 121.52639, [480, 0]);
const HO_CHI_MINH = city("VN", 1566083, "Ho Chi Minh City", "Asia/Ho_Chi_Minh", 10.82302, 106.62965, [420, 0]);
const BANGKOK = city("TH", 1609350, "Bangkok", "Asia/Bangkok", 13.75398, 100.50144, [420, 0]);
const LONDON = city("GB", 2643743, "London", "Europe/London", 51.50853, -0.12574, [0, 0]);
const SYDNEY_SUMMER = city("AU", 2147714, "Sydney", "Australia/Sydney", -33.86785, 151.20732, [660, 60]);
const LOS_ANGELES_SUMMER = city("US", 5368361, "Los Angeles", "America/Los_Angeles", 34.05223, -118.24368, [-420, 60]);
const NEW_YORK_SUMMER = city("US", 5128581, "New York City", "America/New_York", 40.71427, -74.00597, [-240, 60]);
const NEW_YORK_WINTER = city("US", 5128581, "New York City", "America/New_York", 40.71427, -74.00597, [-300, 0]);
const SHANGHAI_SUMMER = city("CN", 1796236, "Shanghai", "Asia/Shanghai", 31.22222, 121.45806, [540, 60]);
const URUMQI_SUMMER = city("CN", 1529102, "Urumqi", "Asia/Shanghai", 43.80096, 87.60046, [540, 60]);

const ROWS: Readonly<Record<string, readonly Row[]>> = {
  "절기가 드는 분과 그 1분 앞": [
    { at: "2027-02-04 10:45", expected: "병오 신축 갑인 기사" },
    { at: "2027-02-04 10:46", expected: "정미 임인 갑인 기사" },
    { at: "1990-04-05 10:12", expected: "경오 기묘 경자 신사" },
    { at: "1990-04-05 10:13", expected: "경오 경진 경자 신사" },
    { at: "2018-08-07 22:30", expected: "무술 기미 신미 기해" },
    { at: "2018-08-07 22:31", expected: "무술 경신 신미 기해" },
    { at: "2021-12-07 06:56", expected: "신축 기해 기축 정묘" },
    { at: "2021-12-07 06:57", expected: "신축 경자 기축 정묘" },
  ],
  "밤 11시부터 새벽 1시": [
    { at: "2027-03-10 22:59", expected: "정미 계묘 무자 계해" },
    { at: "2027-03-10 23:00", expected: "정미 계묘 무자 갑자" },
    { at: "2027-03-10 23:59", expected: "정미 계묘 무자 갑자" },
    { at: "2027-03-11 00:00", expected: "정미 계묘 기축 갑자" },
    { at: "2027-03-11 00:59", expected: "정미 계묘 기축 갑자" },
    { at: "2027-03-11 01:00", expected: "정미 계묘 기축 을축" },
    { at: "2000-06-16 00:20", place: SEOUL, expected: "경진 임오 갑진 병자" },
  ],
  "서울 밖과 해외": [
    { at: "2020-05-05 09:20", place: BUSAN, expected: "경자 경진 무신 병진" },
    { at: "1995-12-25 06:45", place: TOKYO, expected: "을해 무자 경인 경진" },
    { at: "2005-10-01 05:00", place: TAIPEI, expected: "을유 을유 무오 을묘" },
    { at: "2010-07-07 12:10", place: HO_CHI_MINH, expected: "경인 계미 무오 무오" },
    { at: "1999-09-09 09:09", place: BANGKOK, expected: "기묘 계유 갑자 무진" },
    { at: "2024-02-04 08:27", place: LONDON, expected: "갑진 병인 무술 병진" },
    { at: "2000-02-29 12:30", place: SYDNEY_SUMMER, expected: "경진 무인 정사 병오" },
    { at: "2020-05-05 00:40", place: LOS_ANGELES_SUMMER, expected: "경자 신사 정미 임자" },
    { at: "2024-02-04 03:27", place: NEW_YORK_WINTER, expected: "갑진 병인 무술 갑인" },
  ],
  "공개 쪽의 풀이 보기": [
    { at: "1990-06-15 14:30", place: NEW_YORK_SUMMER, expected: "경오 임오 신해 을미", from: "https://roxyapi.com/reports/samples/bazi.pdf" },
    { at: "1990-06-15 23:30", place: SHANGHAI_SUMMER, expected: "경오 임오 신해 기해", from: "https://roxyapi.com/blogs/bazi-calculators-disagree-day-boundary.md" },
    // 이 보기는 시주만 적혀 있다.
    { at: "1990-06-15 23:30", place: URUMQI_SUMMER, expected: "경오 임오 신해 무술", from: "https://roxyapi.com/blogs/bazi-calculators-disagree-day-boundary.md" },
    // 이 보기는 일주만 적혀 있다.
    { at: "1990-07-15 14:30", place: NEW_YORK_SUMMER, expected: "경오 계미 신사 을미", from: "https://roxyapi.com/docs/guides/chinese-astrology.md" },
    { at: "1955-07-10 23:40", place: SEOUL, expected: "을미 계미 임신 신해", from: "https://apify.com/kdatafactory/saju-engine.md" },
    { at: "1979-12-01 12:00", expected: "기미 을해 임인 병오", from: "https://www.fengshuied.com/?p=523" },
  ],
};

describe("만세력 기준값 서른 가지", () => {
  it("서른 줄이다", () => {
    expect(Object.values(ROWS).flat()).toHaveLength(30);
  });

  describe.each(Object.entries(ROWS))("%s", (_, rows) => {
    it.each(rows.map((row) => [`${row.at} ${row.place?.place?.name ?? ""}`.trim(), row] as const))("%s", (_label, { at, place, expected }) => {
      const [date = "", time = ""] = at.split(" ");
      const table = computeManseTable({ date, time, ...place });
      if (!table.ok || table.hour === null) throw new Error(`${at} 를 계산하지 못했다`);
      const pillars = [table.year, table.month, table.day, table.hour].map(({ pillar }) => `${pillar.stem}${pillar.branch}`);
      expect(pillars.join(" ")).toBe(expected);
    });
  });
});
