/** 태국어 ลัคนา 글의 방콕 시각표와 본문 숫자를 엔진을 다시 돌려 견준다. */
import { computeWestern, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const DAY_MINUTES = 1440;
const BASE = "1996-08-10";

type Place = Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "place">;
const at = (lat: number, lon: number, tzOffsetMinutes: number, tz: string, country: string): Place => ({ lat, lon, tzOffsetMinutes, place: { country, city: 1, name: tz, tz } });

const BANGKOK = at(13.754, 100.501, 420, "Asia/Bangkok", "TH");
const UBON = at(15.238, 104.849, 420, "Asia/Bangkok", "TH");
const SEOUL = at(37.5665, 126.978, 540, "Asia/Seoul", "KR");
const SYDNEY = at(-33.8678, 151.2073, 600, "Australia/Sydney", "AU");
/** 1996년 8월 10일의 시차다. 런던과 뉴욕은 서머타임이다. */
const CITIES: readonly (readonly [string, Place])[] = [
  ["กรุงเทพฯ", BANGKOK],
  ["อุบลราชธานี", UBON],
  ["โซล", SEOUL],
  ["โตเกียว", at(35.6895, 139.6917, 540, "Asia/Tokyo", "JP")],
  ["ลอนดอน", at(51.5085, -0.1257, 60, "Europe/London", "GB")],
  ["นิวยอร์ก", at(40.7143, -74.006, -240, "America/New_York", "US")],
  ["ซิดนีย์", SYDNEY],
];

const pad = (value: number) => String(value).padStart(2, "0");
const clock = (minute: number, mark = ".") => `${pad(Math.floor(minute / 60))}${mark}${pad(minute % 60)}`;
const dateAfter = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
const thai = (ko: string) => signName(SIGNS.findIndex((sign) => sign.ko === ko), "th").replace(/^ราศี/, "");

function skyAt(date: string, minute: number, place: Place = BANGKOK) {
  const days = Math.floor(minute / DAY_MINUTES);
  return computeWestern({ date: dateAfter(date, days), time: clock(minute - days * DAY_MINUTES, ":"), ...place }).raw;
}
const risingAt = (date: string, minute: number, place?: Place) => thai(skyAt(date, minute, place).asc!.sign.ko);

function risingSpans(date: string, place?: Place) {
  const starts: { sign: string; from: number }[] = [];
  let before = risingAt(date, 0, place);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(date, minute, place);
    if (sign !== before) starts.push({ sign, from: minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, from }, i) => ({ sign, from, minutes: starts[i + 1]!.from - from }));
}
const short = (minutes: number) => `${Math.floor(minutes / 60)} ชม. ${minutes % 60} นาที`;
const long = (minutes: number) => `${Math.floor(minutes / 60)} ชั่วโมง ${minutes % 60} นาที`;

function yearOfRising(place: Place): string[] {
  const minutes: string[] = [];
  for (let day = 0; day <= 366; day += 1) {
    const date = dateAfter("1996-01-01", day);
    for (let minute = 0; minute < (day === 366 ? 60 : DAY_MINUTES); minute += 1) minutes.push(risingAt(date, minute, place));
  }
  return minutes;
}

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "rising-sign")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

describe("태국어 상승궁 글의 보기", () => {
  it("방콕의 하루 시각표와 머문 시간이 엔진과 같다", () => {
    const spans = risingSpans(BASE);
    expect(tables[0]).toEqual(spans.map(({ sign, from, minutes }) => [sign, clock(from), short(minutes)]));
    expect(risingAt(BASE, 0)).toBe("พฤษภ");
    expect(text).toContain(`${spans[0]!.from} นาทีแรกหลังเที่ยงคืนยังเป็นราศีพฤษภ`);
    const stay = (sign: string, list = spans) => list.find((span) => span.sign === sign)!.minutes;
    const lengths = spans.map(({ minutes }) => minutes);
    expect([stay("กรกฎ"), stay("ธนู")]).toEqual([Math.max(...lengths), Math.max(...lengths)]);
    expect([stay("มีน"), stay("เมษ")]).toEqual([Math.min(...lengths), Math.min(...lengths)]);
    expect(text).toContain(`กรกฎกับธนูอยู่นาน ${long(stay("กรกฎ"))} มีนกับเมษผ่านไปใน ${long(stay("มีน"))}`);
    const seoul = risingSpans(BASE, SEOUL);
    expect(text).toContain(`สิงห์อยู่นาน ${long(stay("สิงห์", seoul))} แต่เมษอยู่แค่ ${long(stay("เมษ", seoul))}`);
  });

  it("아침과 저녁에 태어난 두 사람과 해가 뜨고 질 때가 엔진과 같다", () => {
    const [morning, evening] = [skyAt(BASE, 6 * 60), skyAt(BASE, 20 * 60 + 30)];
    expect([morning, evening].map(({ sun }) => thai(sun.sign.ko))).toEqual(["สิงห์", "สิงห์"]);
    expect([morning, evening].map(({ asc }) => thai(asc!.sign.ko))).toEqual(["สิงห์", "มีน"]);

    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE, minute);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const minutes = Array.from({ length: DAY_MINUTES }, (_, minute) => minute);
    const closest = (target: number) => minutes.reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best));
    const [east, west] = [closest(0), closest(180)];
    expect(text).toContain(`ขอบฟ้าตะวันออกราว ${clock(east)} น. และขอบฟ้าตะวันตกราว ${clock(west)} น. ลัคนาตอนนั้นคือ${risingAt(BASE, east)}กับ${risingAt(BASE, west)}`);
  });

  it("하루 4분씩 옮겨 읽는 방법은 백 번에 아흔다섯 번 맞는다", () => {
    const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE, minute));
    let same = 0;
    let all = 0;
    for (let ms = Date.UTC(1970, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const days = (ms - Date.UTC(Number(date.slice(0, 4)), 7, 10)) / DAY_MS;
      for (let minute = 0; minute < DAY_MINUTES; minute += 60) {
        if (table[(((minute + 4 * days) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES] === risingAt(date, minute)) same += 1;
        all += 1;
      }
    }
    expect(text).toContain(`${Math.floor((same / all) * 100)} ครั้งใน 100 ครั้ง`);
    expect([table[7 * 60 + 240], risingAt("1996-10-09", 7 * 60)]).toEqual(["ตุลย์", "ตุลย์"]);
    expect(text).toContain("240 นาที บวกเข้าไปเป็น 11.00 น. ในตารางคือราศีตุลย์");
  });

  it("시각과 도시가 어긋날 때 달라지는 몫이 본문과 같다", () => {
    const [bangkok, ubon] = [yearOfRising(BANGKOK), yearOfRising(UBON)];
    const total = 366 * DAY_MINUTES;
    const share = (differs: (i: number) => boolean) => Math.round((Array.from({ length: total }, (_, i) => i).filter(differs).length / total) * 100);
    expect(share((i) => bangkok[i] !== bangkok[i + 30])).toBe(25);
    expect(share((i) => bangkok[i] !== bangkok[i + 60])).toBe(50);
    expect(text).toContain("คลาด 30 นาที ลัคนาเปลี่ยนหนึ่งในสี่ครั้ง ถ้าคลาดหนึ่งชั่วโมง เปลี่ยนครึ่งหนึ่ง");
    expect(text).toContain(`ต่างกันราว ${share((i) => bangkok[i] !== ubon[i])} นาทีในทุก 100 นาที`);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const moment = Date.parse(`${BASE}T13:05:00+07:00`);
    const rows = CITIES.map(([name, place]) => {
      const local = new Date(moment + place.tzOffsetMinutes! * 60_000).toISOString();
      expect(local.slice(0, 10)).toBe(BASE);
      const minute = Number(local.slice(11, 13)) * 60 + Number(local.slice(14, 16));
      return [name, clock(minute), risingAt(BASE, minute, place)];
    });
    expect(tables[1]).toEqual(rows);

    const archer = (place: Place) => risingSpans(BASE, place).find(({ sign }) => sign === "ธนู")!.from;
    expect(text).toContain(`ราศีธนูขึ้นที่อุบลฯ เร็วกว่า ${archer(BANGKOK) - archer(UBON)} นาที`);
    const sydney = risingSpans(BASE, SYDNEY);
    const stay = (sign: string) => long(sydney.find((span) => span.sign === sign)!.minutes);
    expect(text).toContain(`เมษอยู่ ${stay("เมษ")} กันย์อยู่แค่ ${stay("กันย์")}`);
  });

  it("양자리의 시작이 23도 어긋나면 상승궁은 넷에 셋 넘게 앞 별자리다", () => {
    const signs = Array.from({ length: DAY_MINUTES }, (_, minute) => skyAt(BASE, minute).asc!.longitude);
    const previous = signs.filter((degrees) => Math.floor((((degrees - 23) % 360) + 360) % 360 / 30) === (Math.floor(degrees / 30) + 11) % 12);
    expect(previous.length / signs.length).toBeGreaterThan(0.75);
    expect(text).toContain("ลัคนาแบบไทยเลยมักเป็นราศีก่อนหน้า");
  });
});
