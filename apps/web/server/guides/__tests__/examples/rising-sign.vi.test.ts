// 베트남어 상승궁 글의 표와 본문 숫자를 하노이 기준으로 다시 돌려 견준다.
import { computeWestern, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const DAY_MINUTES = 1440;
const BASE = "1996-08-10";
type Place = Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "place">;

const pad = (value: number) => String(value).padStart(2, "0");
const clock = (minute: number) => `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
const duration = (minutes: number) => `${Math.floor(minutes / 60)} giờ ${minutes % 60} phút`;
const dateAfter = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
/** 도시 번호는 계산에 쓰이지 않는다. */
const placeOf = (lat: number, lon: number, tz: string, country: string, tzOffsetMinutes: number): Place => ({ lat, lon, tzOffsetMinutes, place: { country, city: 1, name: tz, tz } });

const HANOI = placeOf(21.025, 105.841, "Asia/Bangkok", "VN", 420);
const SAIGON = placeOf(10.823, 106.63, "Asia/Ho_Chi_Minh", "VN", 420);
const SYDNEY = placeOf(-33.8678, 151.2073, "Australia/Sydney", "AU", 600);

function skyAt(date: string, minute: number, place: Place) {
  const days = Math.floor(minute / DAY_MINUTES);
  return computeWestern({ date: dateAfter(date, days), time: clock(minute - days * DAY_MINUTES), ...place }).raw;
}
const viName = (ko: string | undefined) => signName(SIGNS.findIndex((sign) => sign.ko === ko), "vi");
const risingAt = (date: string, minute: number, place: Place) => skyAt(date, minute, place).asc?.sign.ko ?? "";

function risingSpans(place: Place) {
  const starts: { sign: string; from: number }[] = [];
  let before = risingAt(BASE, 0, place);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(BASE, minute, place);
    if (sign !== before) starts.push({ sign: viName(sign), from: minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, from }, i) => ({ sign, from, minutes: starts[i + 1]!.from - from }));
}

/** 그 순간 그 시간대의 시계가 세계시보다 앞선 분. */
function offsetMinutes(tz: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(utcMs));
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return (Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute")) - utcMs) / 60_000;
}

const body = getGuideArticles().find((a) => a.lang === "vi" && a.slug === "rising-sign")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

describe("베트남어 상승궁 글의 보기", () => {
  it("하노이 하루 시각표가 엔진과 같다", () => {
    const spans = risingSpans(HANOI);
    expect(tables[0]).toEqual(spans.map(({ sign, from, minutes }) => [sign, clock(from), duration(minutes)]));
    expect(viName(risingAt(BASE, 0, HANOI))).toBe("Kim Ngưu");
    expect(spans[0]?.from).toBe(2);
    const stay = (sign: string) => spans.find((span) => span.sign === sign)!.minutes;
    expect(stay("Bọ Cạp")).toBe(Math.max(...spans.map(({ minutes }) => minutes)));
    expect(stay("Bạch Dương")).toBe(Math.min(...spans.map(({ minutes }) => minutes)));
    expect(text).toContain(`Bọ Cạp ở lại ${duration(stay("Bọ Cạp"))}, còn Bạch Dương chỉ ${duration(stay("Bạch Dương"))}.`);
  });

  it("같은 날 아침과 저녁에 태어난 두 사람은 태양궁이 같고 상승궁이 다르다", () => {
    const people = [skyAt(BASE, 6 * 60, HANOI), skyAt(BASE, 20 * 60 + 30, HANOI)];
    expect(people.map(({ sun }) => viName(sun.sign.ko))).toEqual(["Sư Tử", "Sư Tử"]);
    expect(people.map(({ asc }) => viName(asc?.sign.ko))).toEqual(["Sư Tử", "Song Ngư"]);
  });

  it("하루 4분씩 옮겨 표를 읽는 방법이 맞는 몫이 글과 같다", () => {
    const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE, minute, HANOI));
    const hits = (place: Place) => {
      let [same, all] = [0, 0];
      for (let ms = Date.UTC(1970, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
        const date = new Date(ms).toISOString().slice(0, 10);
        const days = (ms - Date.UTC(Number(date.slice(0, 4)), 7, 10)) / DAY_MS;
        for (let minute = 0; minute < DAY_MINUTES; minute += 60) {
          const moved = (((minute + 4 * days) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
          if (table[moved] === risingAt(date, minute, place)) same += 1;
          all += 1;
        }
      }
      return (same / all) * 100;
    };
    expect(Math.floor(hits(HANOI))).toBe(95);
    expect(Math.round(hits(SAIGON))).toBe(90);
    expect(text).toContain("Cứ 100 lần thì khoảng 95 lần khớp");
    expect(text).toContain("TP. Hồ Chí Minh thì còn khoảng 90 lần");

    expect((Date.UTC(1996, 9, 9) - Date.UTC(1996, 7, 10)) / DAY_MS).toBe(60);
    expect([table[7 * 60 + 240], risingAt("1996-10-09", 7 * 60, HANOI)].map(viName)).toEqual(["Bọ Cạp", "Bọ Cạp"]);
    expect(text).toContain("Giờ mới là 11 giờ, tra bảng ra Bọ Cạp.");
  });

  it("남베트남의 시계는 1960년부터 1975년 6월 13일까지 한 시간 빨랐다", () => {
    const at = (date: string) => offsetMinutes("Asia/Ho_Chi_Minh", Date.parse(date));
    expect(["1959-12-30", "1960-01-02", "1975-06-12", "1975-06-14"].map(at)).toEqual([420, 480, 480, 420]);
  });

  it("해의 자리가 동쪽과 서쪽 지평선에 겹친 시각이 엔진과 같다", () => {
    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE, minute, HANOI);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const closest = (target: number) => Array.from({ length: DAY_MINUTES }, (_, minute) => minute).reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best));
    const minutes = [closest(0), closest(180)];
    expect(minutes.map(clock)).toEqual(["05:37", "18:26"]);
    expect(minutes.map((minute) => viName(risingAt(BASE, minute, HANOI)))).toEqual(["Sư Tử", "Bảo Bình"]);
    expect(text).toContain("chân trời phía đông khoảng 5 giờ 37 và chạm chân trời phía tây khoảng 18 giờ 26. Cung Mọc lúc đó lần lượt là Sư Tử và Bảo Bình.");
  });

  it("1996년에 시각이 어긋날 때와 호찌민으로 바꿀 때 달라지는 몫이 글과 같다", () => {
    const yearOf = (place: Place) => Array.from({ length: 366 * DAY_MINUTES + 60 }, (_, i) => risingAt(dateAfter("1996-01-01", Math.floor(i / DAY_MINUTES)), i % DAY_MINUTES, place));
    const [hanoi, saigon] = [yearOf(HANOI), yearOf(SAIGON)];
    const total = 366 * DAY_MINUTES;
    const share = (differs: (i: number) => boolean) => Math.round((Array.from({ length: total }, (_, i) => i).filter(differs).length / total) * 100);
    expect([share((i) => hanoi[i] !== hanoi[i + 30]), share((i) => hanoi[i] !== hanoi[i + 60]), share((i) => hanoi[i] !== saigon[i])]).toEqual([25, 50, 10]);
    const count = (ko: string) => hanoi.slice(0, total).filter((sign) => sign === ko).length;
    expect(count("전갈자리") / count("양자리")).toBeCloseTo(1.4, 1);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const moment = Date.parse(`${BASE}T17:05:00+07:00`);
    const cities = [
      ["Hà Nội", 21.025, 105.841, "Asia/Bangkok", "VN"],
      ["TP. Hồ Chí Minh", 10.823, 106.63, "Asia/Ho_Chi_Minh", "VN"],
      ["Seoul", 37.5665, 126.978, "Asia/Seoul", "KR"],
      ["Tokyo", 35.6895, 139.6917, "Asia/Tokyo", "JP"],
      ["London", 51.5085, -0.1257, "Europe/London", "GB"],
      ["New York", 40.7143, -74.006, "America/New_York", "US"],
      ["Sydney", -33.8678, 151.2073, "Australia/Sydney", "AU"],
    ] as const;
    expect(tables[1]).toEqual(cities.map(([name, lat, lon, tz, country]) => {
      const offset = offsetMinutes(tz, moment);
      const local = new Date(moment + offset * 60_000).toISOString();
      const [date, time] = [local.slice(0, 10), local.slice(11, 16)];
      expect(date).toBe(BASE);
      return [name, time, viName(computeWestern({ date, time, ...placeOf(lat, lon, tz, country, offset) }).raw.asc?.sign.ko)];
    }));
  });

  it("호찌민과 시드니의 값이 본문과 같다", () => {
    const aquarius = (place: Place) => risingSpans(place).find(({ sign }) => sign === "Bảo Bình")!.from;
    expect(text).toContain(`Bảo Bình bắt đầu mọc sớm hơn Hà Nội ${aquarius(HANOI) - aquarius(SAIGON)} phút.`);
    const spans = risingSpans(SYDNEY);
    const stay = (name: string) => duration(spans.find(({ sign }) => sign === name)!.minutes);
    expect(text).toContain(`Bạch Dương ở lại ${stay("Bạch Dương")}, còn Xử Nữ ${stay("Xử Nữ")}.`);
  });
});
