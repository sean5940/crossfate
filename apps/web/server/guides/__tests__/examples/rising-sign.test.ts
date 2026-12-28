// 상승궁 글의 표와 본문 숫자를 엔진을 다시 돌려 견준다.
import { SIGNS, computeWestern, type BirthInput } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideBlock } from "@/server/guides/guide-types";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const DAY_MINUTES = 1440;
const BASE = "1996-08-10";

type Place = Pick<BirthInput, "lat" | "lon" | "tzOffsetMinutes" | "place">;

const pad = (value: number) => String(value).padStart(2, "0");
const clock = (minute: number) => `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
const dateAfter = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** 그날 0시에서 `minute` 분 지난 순간의 서양 점성술 값. 자정을 넘으면 다음 날로 센다. */
function skyAt(date: string, minute: number, place: Place = {}) {
  const days = Math.floor(minute / DAY_MINUTES);
  return computeWestern({ date: dateAfter(date, days), time: clock(minute - days * DAY_MINUTES), ...place }).raw;
}

function risingAt(date: string, minute: number, place: Place = {}): string {
  return skyAt(date, minute, place).asc?.sign.ko ?? "";
}

/** 그날 0시 뒤에 새로 떠오르기 시작한 별자리와 머문 시간(분). 열두 개까지 센다. */
function risingSpans(date: string, place: Place = {}) {
  const starts: { sign: string; from: number }[] = [];
  let before = risingAt(date, 0, place);
  for (let minute = 1; starts.length < 13; minute += 1) {
    const sign = risingAt(date, minute, place);
    if (sign !== before) starts.push({ sign, from: minute });
    before = sign;
  }
  return starts.slice(0, 12).map(({ sign, from }, i) => ({ sign, from, minutes: starts[i + 1]!.from - from }));
}

const duration = (minutes: number) => `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`;

/** 해외 도시는 그 순간의 시차로 계산한다. 도시 번호는 계산에 쓰이지 않는다. */
function overseas(lat: number, lon: number, tz: string, country: string): Place & { tz: string } {
  return { lat, lon, tz, place: { country, city: 1, name: tz, tz } };
}

const SEOUL_CLOCK_MS = Date.parse(`${BASE}T14:05:00+09:00`);
const BUSAN: Place = { lat: 35.1017, lon: 129.03 };
const SYDNEY = overseas(-33.8678, 151.2073, "Australia/Sydney", "AU");
const CITIES: readonly (readonly [string, Place & { tz: string }])[] = [
  ["서울", { tz: "Asia/Seoul" }],
  ["부산", { ...BUSAN, tz: "Asia/Seoul" }],
  ["도쿄", overseas(35.6895, 139.6917, "Asia/Tokyo", "JP")],
  ["방콕", overseas(13.754, 100.5014, "Asia/Bangkok", "TH")],
  ["런던", overseas(51.5085, -0.1257, "Europe/London", "GB")],
  ["뉴욕", overseas(40.7143, -74.006, "America/New_York", "US")],
  ["시드니", SYDNEY],
];

/** 그 순간 그 시간대의 시계가 세계시보다 앞선 분. */
function offsetMinutes(tz: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(utcMs));
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return (Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute")) - utcMs) / 60_000;
}

function cityRow([name, { tz, ...place }]: (typeof CITIES)[number]): { date: string; row: string[] } {
  const tzOffsetMinutes = offsetMinutes(tz, SEOUL_CLOCK_MS);
  const local = new Date(SEOUL_CLOCK_MS + tzOffsetMinutes * 60_000).toISOString();
  const [date, time] = [local.slice(0, 10), local.slice(11, 16)];
  const { asc } = computeWestern({ date, time, ...place, tzOffsetMinutes }).raw;
  return { date, row: [name, time, asc?.sign.ko ?? ""] };
}

/** 1996년의 모든 분. 뒤로 한 시간을 더 센다. */
function yearOfRising(place: Place = {}): string[] {
  const minutes: string[] = [];
  for (let day = 0; day <= 366; day += 1) {
    const date = dateAfter("1996-01-01", day);
    for (let minute = 0; minute < (day === 366 ? 60 : DAY_MINUTES); minute += 1) minutes.push(risingAt(date, minute, place));
  }
  return minutes;
}
const YEAR_MINUTES = 366 * DAY_MINUTES;

const article = getGuideArticles().find((a) => a.lang === "ko" && a.slug === "rising-sign")!;
const tables = article.body.filter((b): b is Extract<GuideBlock, { kind: "table" }> => b.kind === "table");
const text = article.body.flatMap((b) => (b.kind === "paragraph" ? [b.text] : [])).join("\n");

describe("상승궁 글의 보기", () => {
  it("하루 시각표의 별자리, 시작 시각, 머문 시간이 엔진과 같다", () => {
    const spans = risingSpans(BASE);
    expect(tables[0]?.rows).toEqual(spans.map(({ sign, from, minutes }) => [sign, clock(from), duration(minutes)]));
    expect(risingAt(BASE, 0)).toBe("황소자리");
    expect(spans[0]?.from).toBe(5);
    expect(text).toContain("자정부터 5분 동안은 전날 밤에 떠오른 황소자리");

    const byLength = spans.toSorted((a, b) => b.minutes - a.minutes);
    expect(byLength[0]?.minutes).toBe(149);
    expect(byLength.at(-1)).toMatchObject({ sign: "양자리", minutes: 75 });
    expect(text).toContain("사자자리는 2시간 29분을 머물렀고 양자리는 1시간 15분 만에");
  });

  it("같은 날 아침과 저녁에 태어난 두 사람은 태양궁이 같고 상승궁이 다르다", () => {
    const [morning, evening] = [skyAt(BASE, 6 * 60), skyAt(BASE, 20 * 60 + 30)];
    expect([morning.sun.sign.ko, evening.sun.sign.ko]).toEqual(["사자자리", "사자자리"]);
    expect([morning.asc?.sign.ko, evening.asc?.sign.ko]).toEqual(["사자자리", "물고기자리"]);
    expect(text).toContain("아침에 태어난 사람이 사자자리, 저녁에 태어난 사람이 물고기자리");
  });

  it("하루 4분씩 옮겨 표를 읽는 방법은 백 번에 아흔다섯 번 엔진과 같다", () => {
    const table = Array.from({ length: DAY_MINUTES }, (_, minute) => risingAt(BASE, minute));
    let same = 0;
    let all = 0;
    for (let ms = Date.UTC(1970, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const year = Number(date.slice(0, 4));
      const days = (ms - Date.UTC(year, 7, 10)) / DAY_MS;
      for (let minute = 0; minute < DAY_MINUTES; minute += 60) {
        // 이 기간에 서머타임을 쓴 해는 둘뿐이다. 글이 시키는 대로 앞당긴 시간을 먼저 뺀다.
        const summer = year === 1987 || year === 1988 ? offsetMinutes("Asia/Seoul", ms + (minute - 540) * 60_000) - 540 : 0;
        const moved = (((minute - summer + 4 * days) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
        if (table[moved] === risingAt(date, minute)) same += 1;
        all += 1;
      }
    }
    expect(Math.floor((same / all) * 100)).toBe(95);
    expect(text).toContain("백 번에 아흔다섯 번");

    expect((Date.UTC(1996, 9, 9) - Date.UTC(1996, 7, 10)) / DAY_MS).toBe(60);
    expect(table[7 * 60 + 240]).toBe("천칭자리");
    expect(risingAt("1996-10-09", 7 * 60)).toBe("천칭자리");
    expect(text).toContain("240분을 더해요. 11시가 되니 표에서 천칭자리예요.");
  });

  it("해의 자리가 동쪽과 서쪽 지평선에 겹친 시각과 그때의 상승궁이 엔진과 같다", () => {
    const gapTo = (minute: number, target: number) => {
      const { asc, sun } = skyAt(BASE, minute);
      return Math.abs(((asc!.longitude - sun.longitude - target + 540) % 360) - 180);
    };
    const closest = (target: number) =>
      Array.from({ length: DAY_MINUTES }, (_, minute) => minute).reduce((best, m) => (gapTo(m, target) < gapTo(best, target) ? m : best));
    const [east, west] = [closest(0), closest(180)];
    expect([clock(east), clock(west)]).toEqual(["05:48", "19:26"]);
    expect([risingAt(BASE, east), risingAt(BASE, west)]).toEqual(["사자자리", "물병자리"]);
    expect(text).toContain("5시 48분쯤 동쪽 지평선에, 19시 26분쯤 서쪽 지평선에 걸렸어요");
  });

  it("시각이 어긋날 때와 부산으로 바꿀 때 상승궁이 달라지는 몫이 본문과 같다", () => {
    const seoul = yearOfRising();
    const busan = yearOfRising(BUSAN);
    const share = (differs: (i: number) => boolean) =>
      Math.round((Array.from({ length: YEAR_MINUTES }, (_, i) => i).filter(differs).length / YEAR_MINUTES) * 100);
    expect(share((i) => seoul[i] !== seoul[i + 30])).toBe(25);
    expect(share((i) => seoul[i] !== seoul[i + 60])).toBe(50);
    expect(share((i) => seoul[i] !== busan[i])).toBe(7);
    expect(text).toContain("30분 어긋나면 네 번에 한 번");
    expect(text).toContain("한 시간 어긋나면 두 번에 한 번");
    expect(text).toContain("100분에 7분쯤");

    const count = (sign: string) => seoul.slice(0, YEAR_MINUTES).filter((s) => s === sign).length;
    expect(count("전갈자리") / count("양자리")).toBeCloseTo(2, 1);
  });

  it("같은 순간 일곱 도시의 시계와 상승궁이 엔진과 같다", () => {
    const rows = CITIES.map(cityRow);
    expect(rows.map(({ date }) => date)).toEqual(CITIES.map(() => BASE));
    expect(tables[1]?.rows).toEqual(rows.map(({ row }) => row));
  });

  it("부산과 시드니에서 머문 시간이 본문과 같다", () => {
    const archer = (place?: Place) => risingSpans(BASE, place).find(({ sign }) => sign === "사수자리")!.from;
    expect(archer() - archer(BUSAN)).toBe(14);
    expect(text).toContain("서울보다 14분 먼저");

    const { tz, ...place } = SYDNEY;
    const spans = risingSpans(BASE, { ...place, tzOffsetMinutes: offsetMinutes(tz, SEOUL_CLOCK_MS) });
    const stay = (name: string) => duration(spans.find(({ sign }) => sign === name)!.minutes);
    expect(text).toContain(`양자리가 ${stay("양자리")}, 처녀자리가 ${stay("처녀자리")}을 머물렀어요`);
  });

  it("표에 열두 별자리가 한 번씩 나온다", () => {
    expect(tables[0]?.rows.map(([sign]) => sign).toSorted()).toEqual(SIGNS.map(({ ko }) => ko).toSorted());
  });
});
