// 번체 「상승궁이란」 글의 타이베이 시각표와 본문 숫자를 엔진을 다시 돌려 견준다.
import { computeWestern, SIGNS, type BirthInput } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { offsetAt } from "@/lib/geo/zone";

import { numbersOf, zhGuide, zhSign } from "./zh-hant-example";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;

interface City {
  lat: number;
  lon: number;
  tz: string;
}
const TAIPEI: City = { lat: 25.053, lon: 121.526, tz: "Asia/Taipei" };
const HONG_KONG: City = { lat: 22.278, lon: 114.175, tz: "Asia/Hong_Kong" };
const SYDNEY: City = { lat: -33.8678, lon: 151.2073, tz: "Australia/Sydney" };
/** 표의 차례다. 타이베이, 홍콩, 서울, 도쿄, 런던, 뉴욕, 시드니. */
const CITIES: readonly City[] = [
  TAIPEI,
  HONG_KONG,
  { lat: 37.5665, lon: 126.978, tz: "Asia/Seoul" },
  { lat: 35.6895, lon: 139.6917, tz: "Asia/Tokyo" },
  { lat: 51.5085, lon: -0.1257, tz: "Europe/London" },
  { lat: 40.7143, lon: -74.006, tz: "America/New_York" },
  SYDNEY,
];
/** 타이베이의 1996년 8월 10일 0시다. */
const BASE = Date.parse("1996-08-10T00:00:00+08:00");
const guide = zhGuide("rising-sign");

/** 세계시 한 순간을 그 도시에서 본 하늘이다. 시차를 0 으로 두고 세계시를 그대로 넣는다. */
function skyAt(ms: number, { lat, lon }: City) {
  const utc = new Date(ms).toISOString();
  const input: BirthInput = { date: utc.slice(0, 10), time: utc.slice(11, 16), lat, lon, tzOffsetMinutes: 0, place: { country: "GB", city: 1, name: "UTC", tz: "UTC" } };
  return computeWestern(input).raw;
}
const risingAt = (ms: number, at: City) => skyAt(ms, at).asc!.sign.ko;

/** `from` 뒤에 새로 떠오르기 시작한 별자리 열두 개와 머문 분이다. */
function risingSpans(from: number, at: City) {
  const starts: { sign: string; minute: number }[] = [];
  let before = risingAt(from, at);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(from + minute * MINUTE_MS, at);
    if (sign !== before) starts.push({ sign, minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, minute }, i) => ({ sign, minute, minutes: starts[i + 1]!.minute - minute }));
}
const hourMinute = (minutes: number) => [Math.floor(minutes / 60), minutes % 60];

describe("zh-hant rising-sign 의 보기", () => {
  it("타이베이의 하루 시각표가 엔진과 같다", () => {
    const spans = risingSpans(BASE, TAIPEI);
    expect(guide.rows(6).map((row) => [row[0], numbersOf(row[1]!), numbersOf(row[2]!)])).toEqual(
      spans.map(({ sign, minute, minutes }) => [zhSign(sign), hourMinute(minute), hourMinute(minutes)]),
    );
    expect(spans.map(({ sign }) => sign).toSorted()).toEqual(SIGNS.map(({ ko }) => ko).toSorted());

    const midnight = risingAt(BASE, TAIPEI);
    const byLength = spans.toSorted((a, b) => b.minutes - a.minutes);
    const [longest, shortest] = [byLength[0]!, byLength.at(-1)!];
    expect([midnight, longest.sign, shortest.sign]).toEqual(["쌍둥이자리", "사자자리", "물고기자리"]);
    for (const sign of [midnight, longest.sign, shortest.sign]) expect(guide.text(7)).toContain(zhSign(sign));
    expect(guide.numbers(7)).toEqual([0, ...hourMinute(spans[0]!.minute - 1), ...hourMinute(longest.minutes), ...hourMinute(shortest.minutes), 1.5]);
  });

  it("같은 날 아침과 저녁에 태어난 두 사람은 태양궁이 같고 상승궁이 다르다", () => {
    const [morning, evening] = [6 * 60, 20 * 60 + 30].map((minute) => skyAt(BASE + minute * MINUTE_MS, TAIPEI));
    expect([morning, evening].map((sky) => sky!.sun.sign.ko)).toEqual(["사자자리", "사자자리"]);
    expect([morning, evening].map((sky) => sky!.asc!.sign.ko)).toEqual(["사자자리", "물고기자리"]);
    expect(guide.text(2).lastIndexOf(zhSign("물고기자리"))).toBeGreaterThan(guide.text(2).lastIndexOf(zhSign("사자자리")));
    expect(guide.numbers(2)).toEqual([1996, 8, 10, 6, 8, 30]);
  });

  it("하루 4분씩 옮겨 표를 읽는 방법은 백 번에 아흔다섯 번 엔진과 같다", () => {
    const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE + minute * MINUTE_MS, TAIPEI));
    let [same, all] = [0, 0];
    for (let day = Date.UTC(1970, 0, 1); day <= Date.UTC(2009, 11, 31); day += DAY_MS) {
      const days = (day - Date.UTC(new Date(day).getUTCFullYear(), 7, 10)) / DAY_MS;
      for (let minute = 0; minute < DAY_MINUTES; minute += 60) {
        // 표준시로 센 분이다. 글이 시키는 대로 서머타임 한 시간을 먼저 뺀 시각과 같다.
        const moved = (((minute + 4 * days) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
        if (table[moved] === risingAt(day + (minute - 480) * MINUTE_MS, TAIPEI)) same += 1;
        all += 1;
      }
    }
    expect(guide.numbers(11)).toEqual([1970, 2009, Math.floor((same / all) * 100)]);

    const later = table[7 * 60 + 240]!;
    expect(risingAt(Date.parse("1996-10-09T07:00:00+08:00"), TAIPEI)).toBe(later);
    expect(guide.text(10)).toContain(zhSign(later));
    expect(guide.numbers(10)).toEqual([10, 9, 7, 8, 10, 60, 60, 4, 240, 11, 8, 10, 24, 24, 0, 24]);
  });

  it("대만에서 서머타임을 쓴 해가 글과 같다", () => {
    const summer = Array.from({ length: 2010 - 1946 }, (_, i) => 1946 + i).filter((year) => offsetAt("Asia/Taipei", Date.UTC(year, 7, 1)) === 540);
    const recent = summer.filter((year) => year > 1961);
    const monthsOf = (year: number) => Array.from({ length: 12 }, (_, month) => month + 1).filter((month) => offsetAt("Asia/Taipei", Date.UTC(year, month - 1, 15)) === 540);
    expect(recent.map((year) => [year, monthsOf(year)[0], monthsOf(year).at(-1)])).toEqual([[1974, 4, 9], [1975, 4, 9], [1979, 7, 9]]);
    expect(guide.numbers(9)).toEqual([4, 1974, 1975, 4, 9, 1979, 7, 9, 1961]);
    expect(summer).toContain(1961);
    expect(summer.length - recent.length).toBeGreaterThan(5);
  });

  it("해의 자리가 동쪽과 서쪽 지평선에 겹친 시각과 그때의 상승궁이 엔진과 같다", () => {
    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE + minute * MINUTE_MS, TAIPEI);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const closest = (target: number) =>
      Array.from({ length: DAY_MINUTES }, (_, minute) => minute).reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best));
    const [east, west] = [closest(0), closest(180)];
    expect(guide.numbers(12)).toEqual([8, 10, ...hourMinute(east), ...hourMinute(west)]);
    const [first, second] = [east, west].map((minute) => guide.text(12).lastIndexOf(zhSign(risingAt(BASE + minute * MINUTE_MS, TAIPEI))));
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first!);
  });

  it("시각이 어긋날 때와 홍콩으로 바꿀 때 상승궁이 달라지는 몫이 글과 같다", () => {
    const start = Date.parse("1996-01-01T00:00:00+08:00");
    const length = 366 * DAY_MINUTES;
    const yearOf = (at: City) => Array.from({ length: length + 60 }, (_, minute) => risingAt(start + minute * MINUTE_MS, at));
    const [taipei, hongKong] = [yearOf(TAIPEI), yearOf(HONG_KONG)];
    const share = (match: (i: number) => boolean) => Array.from({ length }, (_, i) => i).filter(match).length / length;
    // 글은 네 번에 한 번, 두 번에 한 번, 사분의 일이라고 말로 적었다.
    expect(share((i) => taipei[i] !== taipei[i + 30])).toBeCloseTo(0.25, 2);
    expect(share((i) => taipei[i] !== taipei[i + 60])).toBeCloseTo(0.5, 2);
    expect(share((i) => taipei[i] !== hongKong[i])).toBeCloseTo(0.25, 1);
    expect(share((i) => taipei[i] === "전갈자리") / share((i) => taipei[i] === "양자리")).toBeCloseTo(1.5, 1);
    expect(guide.numbers(14)).toEqual([1996, 1, 30, 30]);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const moment = BASE + (13 * 60 + 10) * MINUTE_MS;
    expect(guide.numbers(18)).toEqual([13, 10]);
    expect(guide.rows(19).map((row) => row.slice(1))).toEqual(
      CITIES.map((at) => {
        const local = new Date(moment + offsetAt(at.tz, moment) * MINUTE_MS).toISOString();
        expect(local.slice(0, 10)).toBe("1996-08-10");
        return [local.slice(11, 16), zhSign(risingAt(moment, at))];
      }),
    );

    const archer = (at: City) => risingSpans(BASE, at).find(({ sign }) => sign === "사수자리")!.minute;
    const sydney = risingSpans(Date.parse("1996-08-10T00:00:00+10:00"), SYDNEY);
    const stay = (name: string) => hourMinute(sydney.find(({ sign }) => sign === name)!.minutes);
    expect(guide.numbers(20)).toEqual([archer(HONG_KONG) - archer(TAIPEI), 1996, ...stay("양자리"), ...stay("처녀자리")]);
  });
});
