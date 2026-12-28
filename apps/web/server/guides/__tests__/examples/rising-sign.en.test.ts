// 영어 글 「What is a rising sign?」 의 뉴욕 시각표와 본문 숫자를 엔진을 다시 돌려 견준다.
import { computeWestern, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { offsetAt } from "@/lib/geo/zone";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;

interface City {
  name: string;
  lat: number;
  lon: number;
  tz: string;
}
const city = (name: string, lat: number, lon: number, tz: string): City => ({ name, lat, lon, tz });

const NEW_YORK = city("New York", 40.7143, -74.006, "America/New_York");
const BOSTON = city("Boston", 42.358, -71.06, "America/New_York");
const CHICAGO = city("Chicago", 41.85, -87.65, "America/Chicago");
const SYDNEY = city("Sydney", -33.8678, 151.2073, "Australia/Sydney");
const CITIES: readonly City[] = [
  NEW_YORK,
  BOSTON,
  CHICAGO,
  city("Los Angeles", 34.052, -118.244, "America/Los_Angeles"),
  city("London", 51.5085, -0.1257, "Europe/London"),
  city("Seoul", 37.5665, 126.978, "Asia/Seoul"),
  SYDNEY,
];
/** 뉴욕의 1996년 8월 10일 0시다. 서머타임이 켜져 있다. */
const BASE = Date.parse("1996-08-10T00:00:00-04:00");

/** 세계시 한 순간을 그 도시에서 본 하늘이다. 시차를 0 으로 두고 세계시를 그대로 넣는다. */
function skyAt(ms: number, { lat, lon }: City) {
  const utc = new Date(ms).toISOString();
  const input: BirthInput = { date: utc.slice(0, 10), time: utc.slice(11, 16), lat, lon, tzOffsetMinutes: 0, place: { country: "GB", city: 1, name: "UTC", tz: "UTC" } };
  return computeWestern(input).raw;
}
const signOf = (ko: string | undefined) => signName(SIGNS.findIndex((sign) => sign.ko === ko), "en");
const risingAt = (ms: number, at: City) => signOf(skyAt(ms, at).asc?.sign.ko);

function risingSpans(from: number, at: City) {
  const starts: { sign: string; minute: number }[] = [];
  let before = risingAt(from, at);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(from + minute * MINUTE_MS, at);
    if (sign !== before) starts.push({ sign, minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, minute }, i) => ({ sign, minute, lasts: starts[i + 1]!.minute - minute }));
}

const clock = (minute: number) => {
  const hour = Math.floor(minute / 60);
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};
const localClock = (ms: number, { tz }: City) => {
  const local = new Date(ms + offsetAt(tz, ms) * MINUTE_MS);
  return { date: local.toISOString().slice(0, 10), time: clock(local.getUTCHours() * 60 + local.getUTCMinutes()) };
};

const body = getGuideArticles().find((a) => a.lang === "en" && a.slug === "rising-sign")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

/** 그해 표준시의 시차다. 남반구 도시는 이 시험에서 쓰지 않는다. */
const standardOffset = (tz: string, year: number) => offsetAt(tz, Date.UTC(year, 0, 15));

/** 표로 어림한 답이 엔진과 같은 몫(백분율)이다. 표준시였던 때는 한 시간을 먼저 더한다. */
function tableShare(table: readonly string[], at: City, firstYear: number, lastYear: number): number {
  let same = 0;
  let all = 0;
  for (let day = Date.UTC(firstYear, 0, 1); day <= Date.UTC(lastYear, 11, 31); day += DAY_MS) {
    const year = new Date(day).getUTCFullYear();
    const shift = (4 * (day - Date.UTC(year, 7, 10))) / DAY_MS;
    for (let hour = 0; hour < 24; hour += 1) {
      const wall = day + hour * HOUR_MS;
      const offset = offsetAt(at.tz, wall - standardOffset(at.tz, year) * MINUTE_MS);
      const summer = offset - standardOffset(at.tz, year);
      const minute = (((hour * 60 + 60 - summer + shift) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
      if (table[minute] === risingAt(wall - offset * MINUTE_MS, at)) same += 1;
      all += 1;
    }
  }
  return (same / all) * 100;
}

describe("영어 상승궁 글의 보기", () => {
  const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE + minute * MINUTE_MS, NEW_YORK));

  it("뉴욕 하루 시각표가 엔진과 같다", () => {
    const spans = risingSpans(BASE, NEW_YORK);
    expect(tables[0]).toEqual(spans.map(({ sign, minute, lasts }) => [sign, clock(minute), `${Math.floor(lasts / 60)} hr ${lasts % 60} min`]));
    expect([table[0], spans[0]?.minute]).toEqual(["Taurus", 18]);
    const order = spans.toSorted((a, b) => b.lasts - a.lasts);
    expect([order[0], order.at(-1)]).toMatchObject([{ sign: "Leo", lasts: 153 }, { sign: "Pisces", lasts: 71 }]);
    expect(text).toContain("Leo stayed for 2 hours and 33 minutes, and Pisces was gone in 1 hour and 11.");
  });

  it("같은 날 태어난 두 사람은 태양궁이 같고 상승궁이 다르다", () => {
    const people = [6, 20.5].map((hour) => BASE + hour * HOUR_MS);
    expect(people.map((ms) => signOf(skyAt(ms, NEW_YORK).sun.sign.ko))).toEqual(["Leo", "Leo"]);
    expect(people.map((ms) => risingAt(ms, NEW_YORK))).toEqual(["Leo", "Pisces"]);
  });

  it("표로 어림하는 법이 맞는 몫이 본문과 같다", () => {
    expect(Math.floor(tableShare(table, NEW_YORK, 1970, 2009))).toBe(94);
    expect(text).toContain("about 94 times in 100");
    const northern = [CHICAGO, city("Philadelphia", 39.952, -75.164, "America/New_York"), city("Denver", 39.739, -104.985, "America/Denver")];
    for (const at of northern) expect(tableShare(table, at, 1990, 1999)).toBeGreaterThan(90);
    expect(Math.round(tableShare(table, city("Miami", 25.774, -80.194, "America/New_York"), 1990, 1999) / 25)).toBe(3);
    expect(table[7 * 60 + 240]).toBe("Libra");
    expect(risingAt(Date.parse("1996-10-09T07:00:00-04:00"), NEW_YORK)).toBe("Libra");
  });

  it("해가 두 지평선에 걸린 시각과 그때의 상승궁이 본문과 같다", () => {
    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE + minute * MINUTE_MS, NEW_YORK);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const minutes = Array.from({ length: DAY_MINUTES }, (_, minute) => minute);
    const [east, west] = [0, 180].map((target) => minutes.reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best)));
    expect([clock(east!), clock(west!)]).toEqual(["6:06 AM", "7:56 PM"]);
    expect([table[east!], table[west!]]).toEqual(["Leo", "Aquarius"]);
    expect(text).toContain("at about 6:06 AM and the western one at about 7:56 PM");
  });

  it("시각이 어긋날 때와 보스턴으로 바꿀 때 달라지는 몫이 본문과 같다", () => {
    const start = Date.parse("1996-01-01T00:00:00-05:00");
    const YEAR_MINUTES = 366 * DAY_MINUTES;
    const yearOf = (at: City) => Array.from({ length: YEAR_MINUTES + 60 }, (_, minute) => risingAt(start + minute * MINUTE_MS, at));
    const [home, boston] = [yearOf(NEW_YORK), yearOf(BOSTON)];
    const share = (differs: (i: number) => boolean) => {
      let count = 0;
      for (let i = 0; i < YEAR_MINUTES; i += 1) if (differs(i)) count += 1;
      return Math.round((count / YEAR_MINUTES) * 100);
    };
    expect(share((i) => home[i] !== home[i + 30])).toBe(25);
    expect(share((i) => home[i] !== home[i + 60])).toBe(50);
    expect(share((i) => home[i] !== boston[i])).toBe(10);
    expect(share((i) => home[i] === "Scorpio") / share((i) => home[i] === "Aries")).toBeCloseTo(2, 0);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const moment = Date.parse("1996-08-10T09:35:00-04:00");
    expect(CITIES.map((at) => localClock(moment, at).date)).toEqual(CITIES.map(() => "1996-08-10"));
    expect(tables[1]).toEqual(CITIES.map((at) => [at.name, localClock(moment, at).time, risingAt(moment, at)]));
  });

  it("보스턴과 시드니의 시간이 본문과 같다", () => {
    const libra = (at: City) => risingSpans(BASE, at).find(({ sign }) => sign === "Libra")!.minute;
    expect(libra(NEW_YORK) - libra(BOSTON)).toBe(11);
    const sydney = risingSpans(Date.parse("1996-08-10T00:00:00+10:00"), SYDNEY);
    expect(["Aries", "Virgo"].map((name) => sydney.find(({ sign }) => sign === name)?.lasts)).toEqual([142, 80]);
    expect(text).toContain("Aries took 2 hours and 22 minutes and Virgo took 1 hour and 20");
  });
});
