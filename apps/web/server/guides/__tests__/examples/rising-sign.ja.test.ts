// 일본어 「상승궁」 글의 시각표와 셈을 도쿄로 다시 얻어 견준다.
import { ascendant, computeWestern, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { jaGuide, numbersOf } from "./ja-example";

vi.setConfig({ testTimeout: 60_000 });

const [DAY_MS, DAY_MINUTES] = [86_400_000, 1440];
const BASE = "1996-08-10";
const guide = jaGuide("rising-sign");

type Place = Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "place"> & { tz: string };
const at = (lat: number, lon: number, tz = "Asia/Tokyo", country = "JP"): Place => ({ lat, lon, tz, tzOffsetMinutes: 540, place: { country, city: 1, name: tz, tz } });
const [TOKYO, OSAKA, FUKUOKA] = [at(35.69, 139.692), at(34.694, 135.501), at(33.6, 130.417)];
const [NAGOYA, SAPPORO] = [at(35.181, 136.906), at(43.067, 141.35)];
const SYDNEY = at(-33.8678, 151.2073, "Australia/Sydney", "AU");
const CITIES = [TOKYO, OSAKA, FUKUOKA, at(13.754, 100.5014, "Asia/Bangkok", "TH"), at(51.5085, -0.1257, "Europe/London", "GB"), at(40.7143, -74.006, "America/New_York", "US"), SYDNEY];

const pad = (value: number) => String(value).padStart(2, "0");
const clock = (minute: number) => `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
const dateAfter = (date: string, days: number) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
const name = (index: number) => signName(index, "ja");

function skyAt(date: string, minute: number, place: Place = TOKYO) {
  const days = Math.floor(minute / DAY_MINUTES);
  return computeWestern({ date: dateAfter(date, days), time: clock(minute - days * DAY_MINUTES), ...place }).raw;
}
/** 떠오르던 별자리의 번호다. 0 이 양자리다. */
const risingAt = (date: string, minute: number, place?: Place) => SIGNS.findIndex(({ ko }) => ko === skyAt(date, minute, place).asc?.sign.ko);
/**
 * 같은 답을 상승점만 셈해 얻는다. 수백만 번 도는 셈에 쓴다. `computeWestern` 으로 돌리면 CI 에서 1분 넘게 쉬지 않아 vitest 가 응답을 기다리다 끝난다.
 * 일본은 1952년 뒤로 세계시보다 늘 9시간 앞서 시간대 표를 보지 않는다.
 */
const quickRisingAt = (date: string, minute: number, { lat, lon }: Place) =>
  Math.floor(ascendant(2_440_587.5 + Date.parse(date) / DAY_MS + (minute - 540) / DAY_MINUTES, lat!, lon!) / 30);

function spansOf(place?: Place) {
  const starts: { sign: number; from: number }[] = [];
  let before = risingAt(BASE, 0, place);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(BASE, minute, place);
    if (sign !== before) starts.push({ sign, from: minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, from }, i) => ({ sign, from, minutes: starts[i + 1]!.from - from }));
}
const hoursOf = (minutes: number) => [Math.floor(minutes / 60), minutes % 60];

/** 그 순간 그 시간대의 시계가 세계시보다 앞선 분이다. */
function offsetMinutes(tz: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(utcMs));
  const part = (type: string) => Number(parts.find((one) => one.type === type)?.value);
  return (Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute")) - utcMs) / 60_000;
}

describe("ja rising-sign 의 보기", () => {
  const spans = spansOf();
  const stay = (sign: number, list = spans) => hoursOf(list.find((one) => one.sign === sign)!.minutes);

  it("도쿄의 하루 시각표가 엔진과 같다", () => {
    expect(guide.rows(6).map((row) => [row[0], row[1], numbersOf(row[2]!)])).toEqual(spans.map(({ sign, from, minutes }) => [name(sign), clock(from), hoursOf(minutes)]));
    expect(risingAt(BASE, 0)).toBe(spans.at(-1)!.sign);
    const [longest, shortest] = [4, 0];
    expect(Math.max(...spans.map(({ minutes }) => minutes))).toBe(spans.find(({ sign }) => sign === longest)!.minutes);
    expect(Math.min(...spans.map(({ minutes }) => minutes))).toBe(spans.find(({ sign }) => sign === shortest)!.minutes);
    expect(guide.numbers(7)).toEqual([0, ...hoursOf(spans[0]!.from), ...stay(longest), ...stay(shortest), 2]);
  });

  it("같은 날 아침과 밤에 태어난 두 사람의 별자리가 글과 같다", () => {
    expect([5, 21].map((hour) => skyAt(BASE, hour * 60).sun.sign.ko)).toEqual([SIGNS[4]!.ko, SIGNS[4]!.ko]);
    expect([5, 21].map((hour) => risingAt(BASE, hour * 60))).toEqual([4, 0]);
    expect(guide.numbers(2)).toEqual([1996, 8, 10, 5, 9]);
  });

  it("상승점만 셈한 답이 엔진 전체의 답과 같다", () => {
    const dates = Array.from({ length: 31 }, (_, i) => dateAfter("1970-01-01", i * 487));
    const minutes = Array.from({ length: 39 }, (_, i) => i * 37);
    const differs = [TOKYO, NAGOYA, OSAKA, FUKUOKA, SAPPORO].flatMap((place) =>
      dates.flatMap((date) => minutes.filter((minute) => quickRisingAt(date, minute, place) !== risingAt(date, minute, place))),
    );
    expect(differs).toEqual([]);
  });

  it("표로 어림하는 방법이 맞는 몫이 글과 같다", () => {
    const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE, minute));
    const minutesLate = (place: Place) => Math.round((TOKYO.lon! - place.lon!) * 4);
    const hits = (place: Place) => {
      let [same, all] = [0, 0];
      for (let ms = Date.UTC(1970, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
        const date = new Date(ms).toISOString().slice(0, 10);
        const days = (ms - Date.UTC(Number(date.slice(0, 4)), 7, 10)) / DAY_MS;
        for (let minute = 0; minute < DAY_MINUTES; minute += 60) {
          const moved = (minute - minutesLate(place) + 4 * days) % DAY_MINUTES;
          if (table[(moved + DAY_MINUTES) % DAY_MINUTES] === quickRisingAt(date, minute, place)) same += 1;
          all += 1;
        }
      }
      return Math.floor((same / all) * 100);
    };
    expect([TOKYO, NAGOYA, OSAKA].map(hits)).toEqual([95, 95, 95]);
    // 본문은 87.9 를 88 로 적었다.
    expect(hits(SAPPORO)).toBe(87);
    expect(guide.numbers(11)).toEqual([1970, 2009, 1, 100, 95, 100, 88]);

    expect((Date.UTC(1996, 9, 9) - Date.parse(BASE)) / DAY_MS).toBe(60);
    expect([table[10 * 60], risingAt("1996-10-09", 6 * 60)]).toEqual([6, 6]);
    expect(guide.text(10)).toContain(name(6));
    expect(guide.numbers(10)).toEqual([10, 9, 6, 8, 10, 60, 60, 4, 240, 10, 8, 10, 24, 24, 0, 24, ...[NAGOYA, OSAKA, FUKUOKA].map(minutesLate)]);
  });

  it("일본이 서머타임을 쓴 해와 시작한 달과 끝난 달이 글과 같다", () => {
    const summers = Array.from({ length: 60 }, (_, i) => 1946 + i).flatMap((year) => {
      const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(year, 0, 1 + i, 3))).filter((noon) => offsetMinutes("Asia/Tokyo", noon.getTime()) === 600);
      return days.length === 0 ? [] : [{ year, from: days[0]!, to: days.at(-1)! }];
    });
    expect(summers.map(({ year, from, to }) => [year, from.getUTCMonth() + 1, to.getUTCMonth() + 1])).toEqual([[1948, 5, 9], [1949, 4, 9], [1950, 5, 9], [1951, 5, 9]]);
    // 글은 달의 초부터 9월의 전반까지라고 적었다.
    expect(summers.every(({ from, to }) => from.getUTCDate() <= 7 && to.getUTCDate() <= 15)).toBe(true);
    expect(guide.numbers(9)).toEqual([4, 1948, 1951, 1949, 4, 5, 9, 1]);
  });

  it("해가 두 지평선에 걸린 시각과 그때의 상승궁이 글과 같다", () => {
    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE, minute);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const [east, west] = [0, 180].map((target) => Array.from({ length: DAY_MINUTES }, (_, m) => m).reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best)));
    expect([clock(east!), clock(west!)]).toEqual(["05:00", "18:32"]);
    expect([risingAt(BASE, east!), risingAt(BASE, west!)]).toEqual([4, 10]);
    expect(guide.numbers(12)).toEqual([8, 10, 5, 18, 32]);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const moment = Date.parse(`${BASE}T13:30:00+09:00`);
    const rows = CITIES.map((place) => {
      const tzOffsetMinutes = offsetMinutes(place.tz, moment);
      const local = new Date(moment + tzOffsetMinutes * 60_000).toISOString();
      expect(local.slice(0, 10)).toBe(BASE);
      const time = local.slice(11, 16);
      return [time, name(risingAt(BASE, Number(time.slice(0, 2)) * 60 + Number(time.slice(3)), { ...place, tzOffsetMinutes }))];
    });
    expect(guide.rows(19).map((row) => row.slice(1))).toEqual(rows);
  });

  it("시각이나 도시가 달라질 때 상승궁이 바뀌는 몫이 글과 같다", () => {
    const yearOf = (place: Place) =>
      Array.from({ length: 367 }, (_, day) => dateAfter("1996-01-01", day)).flatMap((date, day) =>
        Array.from({ length: day === 366 ? 60 : DAY_MINUTES }, (_, minute) => quickRisingAt(date, minute, place)),
      );
    const all = 366 * DAY_MINUTES;
    const [tokyo, osaka, fukuoka] = [TOKYO, OSAKA, FUKUOKA].map(yearOf) as [number[], number[], number[]];
    const share = (differs: (i: number) => boolean) => {
      let count = 0;
      for (let i = 0; i < all; i += 1) if (differs(i)) count += 1;
      return Math.round((count / all) * 100);
    };
    expect([30, 60].map((gap) => share((i) => tokyo[i] !== tokyo[i + gap]))).toEqual([25, 50]);
    expect(guide.numbers(14)).toEqual([1996, 1, 30, 4, 1, 1, 2, 1, 30]);

    const archer = (place: Place) => spansOf(place).find(({ sign }) => sign === 8)!.from;
    const sydney = spansOf({ ...SYDNEY, tzOffsetMinutes: 600 });
    expect(guide.numbers(20)).toEqual([
      archer(OSAKA) - archer(TOKYO), 1996, 100, share((i) => tokyo[i] !== osaka[i]), 100, share((i) => tokyo[i] !== fukuoka[i]), ...stay(0, sydney), ...stay(5, sydney),
    ]);
    const count = (sign: number) => tokyo.slice(0, all).filter((one) => one === sign).length;
    expect(count(7) / count(0)).toBeCloseTo(1.9, 1);
  });
});
