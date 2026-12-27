import { describe, expect, it, vi } from "vitest";

import { computeAll, computeDdi, type BirthInput } from "@crossfate/engines";
import { crossRead } from "@crossfate/axes";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile } from "@crossfate/narrate";

import { pairCopy } from "@/content/pair-match";
import { MATCH_PAGE_LOCALES } from "@/i18n/match-page-locales";
import { SEOUL } from "@/lib/birth-value";
import { toSolarDate } from "@/lib/lunar-birth";
import { parseBirthFields } from "@/lib/parse";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { EXAMPLE_PAIRS, exampleBirth } from "../examples";
import { checkPairBirth } from "../input";
import { readPair, type PairReading } from "../read";

vi.setConfig({ testTimeout: 60_000 });

const born = (date: string): BirthInput => ({ date, ...SEOUL });
const elementsOf = ({ elements: { 목, 화, 토, 금, 수 } }: PairReading["people"][number]) => [목, 화, 토, 금, 수].join("");
const dayOf = ({ day: { stem, branch } }: PairReading["people"][number]) => stem + branch;

/** 만들기 전에 따로 셈해 맞춘 값이다. 시각은 없고 서울이다. */
const FIXED = [
  ["1988-07-24", "1989-09-22", 40, [-0.3125, -1.3125, -0.5, -0.25, -0.5], "경진·을유", "00510·11121"],
  ["1989-10-31", "1991-04-30", 99, [-0.25, 0.9375, 0.8125, 0.3125, 0.75], "갑자·경오", "21201·01221"],
  ["1990-02-07", "1991-10-25", 73, [-0.4375, 0.375, 0.1875, -0.125, 0.25], "계묘·무진", "21111·00510"],
  ["1977-06-01", "1975-07-04", 59, [0.3125, 0.0625, -0.125, -0.4375, -34 / 48], "기축·신해", "13200·21012"],
  ["1990-01-28", "1996-02-10", 80, [0.25, 0.375, 0, -0.0625, 14 / 48], "계사·정축", "03201·12111"],
  ["1995-05-05", "1995-05-05", 99, [-1, 1, 1, 1, 1], "병신·병신", "11121·11121"],
] as const;

describe("두 생일의 궁합 셈", () => {
  it.each(FIXED)("%s 와 %s 는 %i점이다", (a, b, score, fits, days, elements) => {
    const reading = readPair(born(a), born(b));
    expect(reading.score).toBe(score);
    reading.axes.forEach(({ id, fit }, index) => expect(fit, id).toBeCloseTo(fits[index]!, 10));
    expect(reading.people.map(dayOf).join("·")).toBe(days);
    expect(reading.people.map(elementsOf).join("·")).toBe(elements);
  });

  it.each(FIXED)("%s 와 %s 의 차례를 바꿔도 점수와 다섯 칸과 두 사이가 같다", (a, b) => {
    const [forth, back] = [readPair(born(a), born(b)), readPair(born(b), born(a))];
    expect(back.score).toBe(forth.score);
    expect(back.axes).toEqual(forth.axes);
    expect(back.day).toEqual(forth.day);
    expect(back.sign).toEqual(forth.sign);
    expect(back.people).toEqual([...forth.people].reverse());
  });

  it("생일이 같고 시각을 둘 다 비우면 99점이다", () => {
    for (let index = 0; index < 60; index += 1) {
      const date = dateAt(index * 211);
      expect(readPair(born(date), born(date)).score, date).toBe(99);
    }
  });
});

/** 1970년 1월 1일부터 센 날이다. */
const dateAt = (days: number): string => new Date(days * 86_400_000).toISOString().slice(0, 10);

/** `/birth` 가 서울을 골라 둔 채 보내는 값이다. */
const SEOUL_PLACE = { country: "KR", city: "1835848", name: "서울", lat: "37.5665", lon: "126.978", tz: "Asia/Seoul" };

function sentBirth(date: string, time: string): BirthInput {
  const parsed = parseBirthFields({ date, time, unknownTime: time === "", place: SEOUL_PLACE, locale: "ko" });
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.input;
}

/** 저장된 궁합 화면이 그리는 점수다. */
function savedScore(a: BirthInput, b: BirthInput): number {
  const [one, two] = [a, b].map((input) => crossRead(computeAll(input, FIXED_READING_REFERENCE_TIME))) as [ReturnType<typeof crossRead>, ReturnType<typeof crossRead>];
  const person = (cross: ReturnType<typeof crossRead>, name: string) => ({ name, profile: buildProfile(cross, undefined, "ko") });
  return buildMatchProfile(matchRead(one, two), person(one, "가"), person(two, "나"), "ko").score;
}

/** 서로 다른 해와 달에 흩어진 스무 짝이다. 첫 짝은 서머타임이 있던 1987년 여름에 태어났다. */
const PAIRS = [["1987-07-15", "1990-02-07"], ...Array.from({ length: 19 }, (_, index) => [dateAt(-10_000 + index * 911), dateAt(-6_000 + index * 733)])] as [string, string][];
const TIMES = ["0930", "2345", "0010", "1200", "0459"];

describe("화면이 보기로 드는 두 쌍", () => {
  const [first, second] = EXAMPLE_PAIRS.map(([a, b]) => readPair(exampleBirth(a), exampleBirth(b)));

  // `content/pair-match` 의 `examples` 글이 이 숫자를 적는다.
  it("글에 적은 점수와 다섯 값이 셈과 같다", () => {
    expect(first!.axes.map(({ fit }) => fit)).toEqual([0.625, -0.875, -0.375, -0.25, -1.125]);
    expect([first!.score, second!.score]).toEqual([46, 87]);
    for (const locale of MATCH_PAGE_LOCALES) {
      const { pairs } = pairCopy(locale).examples;
      const sum = pairs[0]!.sum.replaceAll("\u2212", "-");
      for (const { fit } of first!.axes) expect(sum, locale).toContain(String(fit));
      expect(pairs.map(({ title }) => /\d+/.exec(title)?.[0]), locale).toEqual(["46", "87"]);
    }
  });

  it("부딪히는 줄의 값이 가운데 줄보다 늘 낮다", () => {
    for (const { axes } of [first!, second!]) {
      const valuesOf = (tier: string) => axes.filter((axis) => axis.tier === tier).map(({ fit }) => fit);
      expect(valuesOf("low").length).toBeGreaterThan(0);
      expect(Math.max(...valuesOf("low"))).toBeLessThan(Math.min(...valuesOf("mid"), 0));
    }
  });
});

describe("저장된 궁합과 같은 점수", () => {
  it.each(PAIRS)("시각이 없는 %s 와 %s", (a, b) => {
    const [one, two] = [sentBirth(a, ""), sentBirth(b, "")];
    expect(readPair(one, two).score).toBe(savedScore(one, two));
  });

  it("서울에서 태어난 시각을 넣은 스무 짝", () => {
    PAIRS.forEach(([a, b], index) => {
      const [one, two] = [sentBirth(a, TIMES[index % 5] ?? ""), sentBirth(b, TIMES[(index + 2) % 5] ?? "")];
      const reading = readPair(one, two);
      expect(reading.people.every(({ hasTime }) => hasTime)).toBe(true);
      expect(reading.score, `${a} ${b}`).toBe(savedScore(one, two));
    });
  });

  it.each([
    ["뉴욕", { country: "US", city: "5128581", name: "New York City", lat: "40.714", lon: "-74.006", tz: "America/New_York" }],
    ["런던", { country: "GB", city: "2643743", name: "London", lat: "51.509", lon: "-0.126", tz: "Europe/London" }],
    ["도쿄", { country: "JP", city: "1850147", name: "Tokyo", lat: "35.69", lon: "139.692", tz: "Asia/Tokyo" }],
    ["방콕", { country: "TH", city: "1609350", name: "Bangkok", lat: "13.754", lon: "100.501", tz: "Asia/Bangkok" }],
    ["타이베이", { country: "TW", city: "1668341", name: "Taipei", lat: "25.053", lon: "121.526", tz: "Asia/Taipei" }],
  ])("%s 에서 태어난 스무 짝은 시각이 있어도 없어도 `/birth` 와 같다", (_, place) => {
    const { country, city, name, lat, lon, tz } = place;
    const line = [country, city, name, lat, lon, tz].join("|");
    const rules = { locale: "en", today: "2026-12-25", now: new Date("2026-12-25T03:00:00Z"), minAge: null } as const;
    const here = (date: string, time: string): BirthInput => {
      const checked = checkPairBirth({ date, time, calendar: "solar", country, place: line }, rules, null);
      if (!checked.ok) throw new Error(JSON.stringify(checked.errors));
      return checked.input;
    };
    const saved = (date: string, time: string): BirthInput => {
      const parsed = parseBirthFields({ date, time, unknownTime: time === "", place, locale: "en" });
      if (!parsed.ok) throw new Error(parsed.error);
      return parsed.input;
    };
    PAIRS.forEach(([a, b], index) => {
      for (const [mine, theirs] of [["", ""], [TIMES[index % 5] ?? "", TIMES[(index + 2) % 5] ?? ""]] as const) {
        expect(readPair(here(a, mine), here(b, theirs)).score, `${a} ${b} ${mine}`).toBe(savedScore(saved(a, mine), saved(b, theirs)));
      }
    });
  });

  it("대만에서 태어난 사람이 음력으로 넣은 생일은 두 나라의 음력이 갈리는 날에도 `/birth` 를 지난 점수와 같다", () => {
    const place = { country: "TW", city: "1668341", name: "Taipei", lat: "25.053", lon: "121.526", tz: "Asia/Taipei" };
    const rules = { locale: "zh-hant", today: "2026-12-25", now: new Date("2026-12-25T03:00:00Z"), minAge: null } as const;
    const read = (date: string) => {
      const checked = checkPairBirth({ date, time: "", calendar: "lunar", country: "TW", place: Object.values(place).join("|") }, rules, { toSolarDate });
      const parsed = parseBirthFields({ date, time: "", unknownTime: true, calendar: "lunar", place, locale: "zh-hant" });
      if (!checked.ok || !parsed.ok) throw new Error(date);
      return { here: checked.input, saved: parsed.input };
    };
    const [other, korean] = [read("19911025"), born("1997-02-08")];
    for (const date of ["19970101", "19970110", "19880101", "19660115"]) {
      const { here, saved } = read(date);
      expect(here).toEqual(saved);
      expect(readPair(here, other.here, "zh-hant").score, date).toBe(savedScore(saved, other.saved));
    }
    // 한국 음력으로 잘못 셈하면 하루 뒤의 다른 날이 된다.
    expect(read("19970101").here.date).not.toBe(korean.date);
  });

  it("같은 두 생일도 태어난 나라가 다르면 점수가 달라질 수 있고 영어 화면은 그렇게 말한다", () => {
    const newYork = (date: string): BirthInput => ({ date, lat: 40.714, lon: -74.006, tzOffsetMinutes: -300 });
    const moved = PAIRS.filter(([a, b]) => readPair(newYork(a), newYork(b)).score !== readPair(born(a), born(b)).score);
    expect(moved.length).toBeGreaterThan(0);

    const answers = pairCopy("en").faq.items.map(({ a }) => a).join("\n");
    expect(answers).toContain("same birthdays, birth times and places of birth always give the same score");
    expect(answers).toContain("another country can give another score");
  });

  it.each(FIXED)("고정한 짝 %s 와 %s 는 저장된 화면에서도 %i점이다", (a, b, score) => {
    expect(savedScore(sentBirth(a, ""), sentBirth(b, ""))).toBe(score);
  });
});

describe("띠의 두 기준", () => {
  const signsOf = (date: string) => {
    const { sign, sajuSign } = readPair(born(date), born(date)).people[0];
    return [sign, sajuSign];
  };

  // 0 이 쥐다. 말 6, 뱀 5, 돼지 11, 양 7.
  it.each([
    ["1990-01-28", 6, 5],
    ["1996-02-10", 11, 0],
    ["1990-02-07", 6, 6],
    ["1991-10-25", 7, 7],
    ["1900-01-15", 11, 11],
    ["1900-02-01", 0, 11],
    ["1931-02-10", 6, 7],
  ])("%s 는 설로 %i, 입춘으로 %i 다", (date, seol, ipchun) => {
    expect(signsOf(date)).toEqual([seol, ipchun]);
  });

  it("번체 화면은 태어난 나라의 설로 띠를 센다", () => {
    const at = (date: string, country: string): BirthInput => ({ ...born(date), place: { country, city: 1, name: country, tz: "Asia/Taipei" } });
    const signOf = (date: string, country: string, locale: "ko" | "en" | "zh-hant") => readPair(at(date, country), at(date, country), locale).people[0].sign;
    // 1997년 2월 7일은 대만의 새해 첫날이고 한국은 다음 날이 설이다. 쥐 0, 소 1.
    expect(signOf("1997-02-07", "TW", "zh-hant")).toBe(1);
    expect(signOf("1997-02-07", "KR", "zh-hant")).toBe(0);
    expect(signOf("1997-02-06", "TW", "zh-hant")).toBe(0);
    expect(signOf("1900-01-15", "TW", "zh-hant")).toBe(11);
    // 다른 언어는 전과 같이 한국의 설이다.
    expect(signOf("1997-02-07", "TW", "en")).toBe(0);
    const [zh, ko] = (["zh-hant", "ko"] as const).map((locale) => readPair(at("1997-02-07", "TW"), at("1990-02-07", "TW"), locale));
    expect([zh!.score, zh!.axes]).toEqual([ko!.score, ko!.axes]);
  });

  it("띠별 운세가 셈하는 두 띠와 같다", () => {
    for (let index = 0; index < 400; index += 1) {
      const date = dateAt(-10_500 + index * 50);
      const [year = 0, month = 0, day = 0] = date.split("-").map(Number);
      const ddi = computeDdi({ birth: { year, month, day }, targetYear: 2030 });
      if (!ddi.ok) throw new Error(`${date} 의 띠를 못 구했다`);
      expect(signsOf(date), date).toEqual([ddi.seol.ddi.branch, ddi.ipchun.ddi.branch]);
    }
  });
});
