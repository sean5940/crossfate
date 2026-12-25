import { describe, expect, it, vi } from "vitest";

import { computeAll, computeDdi, type BirthInput } from "@crossfate/engines";
import { crossRead } from "@crossfate/axes";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile } from "@crossfate/narrate";

import { pairCopy } from "@/content/pair-match";
import { SEOUL } from "@/lib/birth-value";
import { parseBirthFields } from "@/lib/parse";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { checkPairBirth } from "../input";
import { readPair, type PairReading } from "../read";

vi.setConfig({ testTimeout: 60_000 });

const born = (date: string): BirthInput => ({ date, ...SEOUL });
const elementsOf = ({ elements: { 목, 화, 토, 금, 수 } }: PairReading["people"][number]) => [목, 화, 토, 금, 수].join("");
const dayOf = ({ day: { stem, branch } }: PairReading["people"][number]) => stem + branch;

/** 만들기 전에 따로 셈해 맞춘 값이다. 시각은 없고 서울이다. */
const FIXED = [
  ["1988-07-24", "1989-09-22", 50, [-0.5, -1, -0.25, 0.5, -0.25], "경진·을유", "00510·11121"],
  ["1989-10-31", "1991-04-30", 78, [-1, 2, 1.75, 1.5, 2], "갑자·경오", "21201·01221"],
  ["1990-02-07", "1991-10-25", 64, [-0.75, 1.25, 1, 0.5, 0.5], "계묘·무진", "21111·00510"],
  ["1977-06-01", "1975-07-04", 56, [0, 0.5, 0, 0, -0.25], "기축·신해", "13200·21012"],
  ["1990-01-28", "1996-02-10", 69, [-0.25, 1.25, 1.25, 0.75, 1], "계사·정축", "03201·12111"],
  ["1995-05-05", "1995-05-05", 77, [-2, 2, 2, 2, 2], "병신·병신", "11121·11121"],
] as const;

describe("두 생일의 궁합 셈", () => {
  it.each(FIXED)("%s 와 %s 는 %i점이다", (a, b, score, axes, days, elements) => {
    const reading = readPair(born(a), born(b));
    expect(reading.score).toBe(score);
    expect(reading.axes.map(({ average }) => average)).toEqual(axes);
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

  it("생일이 같은 두 사람은 언제나 77점이다", () => {
    for (let index = 0; index < 60; index += 1) {
      const date = dateAt(index * 211);
      expect(readPair(born(date), born(date)).score, date).toBe(77);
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
  ])("%s 에서 태어난 스무 짝은 시각이 있어도 없어도 `/birth` 와 같다", (_, place) => {
    const { country, city, name, lat, lon, tz } = place;
    const line = [country, city, name, lat, lon, tz].join("|");
    const rules = { today: "2026-12-25", now: new Date("2026-12-25T03:00:00Z"), minAge: null } as const;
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

  it("같은 두 생일도 태어난 나라가 다르면 점수가 달라질 수 있고 영어 화면은 그렇게 말한다", () => {
    const newYork = (date: string): BirthInput => ({ date, lat: 40.714, lon: -74.006, tzOffsetMinutes: -300 });
    const moved = PAIRS.filter(([a, b]) => readPair(newYork(a), newYork(b)).score !== readPair(born(a), born(b)).score);
    expect(moved.length).toBeGreaterThan(0);

    const answers = pairCopy("en").faq.items.map(({ a }) => a).join("\n");
    expect(answers).toContain("the same birthdays and the same places of birth");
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
