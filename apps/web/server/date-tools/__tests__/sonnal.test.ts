// @vitest-environment node
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { taekilRuleLines } from "@crossfate/engines/date-tools";

import { dateToolCopy } from "@/content/date-tools";
import { SONNAL_MONTHS, sonnalMonthOf, type SonnalMonth } from "@/lib/date-tools/sonnal";

import { sonnalCalendar, sonnalFacts, sonnalLead, sonnalNeighbors } from "../sonnal";

const KO = dateToolCopy("ko");
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

/**
 * 공개된 달력의 손 없는 날을 2026-12-24 에 옮겨 적었다.
 * - 2027년 1월과 2월은 음력 날짜까지 적힌 달력이다: https://www.month2k.com/lunar/2027-01, https://www.month2k.com/lunar/2027-02
 * - 2027년 열두 달은 날짜와 요일 표다: https://www.yugacrew.com/crewletter/son-eomneun-nal-2027
 */
const PUBLISHED_WITH_LUNAR: readonly [SonnalMonth, readonly string[]][] = [
  ["2027-01", ["6 수 11.29", "7 목 11.30", "16 토 12.9", "17 일 12.10", "26 화 12.19", "27 수 12.20"]],
  ["2027-02", ["5 금 12.29", "6 토 12.30", "15 월 1.9", "16 화 1.10", "25 목 1.19", "26 금 1.20"]],
];

const PUBLISHED_2027: readonly [SonnalMonth, string][] = [
  ["2027-01", "6수 7목 16토 17일 26화 27수"],
  ["2027-02", "5금 6토 15월 16화 25목 26금"],
  ["2027-03", "7일 16화 17수 26금 27토"],
  ["2027-04", "5월 6화 15목 16금 25일 26월"],
  ["2027-05", "5수 14금 15토 24월 25화"],
  ["2027-06", "3목 4금 13일 14월 23수 24목"],
  ["2027-07", "3토 12월 13화 22목 23금"],
  ["2027-08", "1일 10화 11수 20금 21토 30월 31화"],
  ["2027-09", "9목 10금 19일 20월 29수"],
  ["2027-10", "8금 9토 18월 19화 28목"],
  ["2027-11", "6토 7일 16화 17수 26금 27토"],
  ["2027-12", "6월 7화 16목 17금 26일 27월"],
];

/** 한국천문연구원 음양력변환(https://astro.kasi.re.kr/life/solc)에서 받아 둔 하루마다의 음력이다. */
const KASI = ["kasi-2027.json", "kasi-samples.json"].flatMap(
  (name) =>
    JSON.parse(
      readFileSync(new URL(`../../../../../test/acceptance/manse-daily-taekil/fixtures/${name}`, import.meta.url), "utf8"),
    ) as { date: string; lunar: { year: number; month: number; day: number; leap: boolean } }[],
);

describe("손 없는 날 표", () => {
  it.each(PUBLISHED_WITH_LUNAR)("%s 은 공개 달력과 날짜·요일·음력까지 같다", (month, expected) => {
    const rows = sonnalCalendar(month).sonFreeDays.map(
      ({ day, weekday, lunar }) => `${day} ${WEEK[weekday]} ${lunar.month}.${lunar.day}`,
    );
    expect(rows).toEqual(expected);
  });

  it.each(PUBLISHED_2027)("%s 은 공개 표와 날짜·요일이 같다", (month, expected) => {
    const actual = sonnalCalendar(month).sonFreeDays.map(({ day, weekday }) => `${day}${WEEK[weekday]}`);
    expect(actual.join(" ")).toBe(expected);
  });

  it.each(SONNAL_MONTHS)("%s 의 음력은 날마다 한국천문연구원 값과 같고 끝자리 9·0 인 날만 손 없는 날이다", (month) => {
    const published = KASI.filter(({ date }) => date.startsWith(month));
    const { days } = sonnalCalendar(month);
    expect(published).toHaveLength(days.length);
    expect(days.map(({ date, lunar }) => ({ date, lunar }))).toEqual(published.map(({ date, lunar }) => ({ date, lunar })));
    expect(days.filter(({ sonFree }) => sonFree).map(({ date }) => date)).toEqual(
      published.filter(({ lunar }) => [9, 0].includes(lunar.day % 10)).map(({ date }) => date),
    );
  });
});

describe("달마다의 글", () => {
  it("2027년 1월은 주말과 겹치는 날과 음력 달이 바뀌는 날을 적는다", () => {
    const calendar = sonnalCalendar("2027-01");
    expect(sonnalLead(KO, calendar)).toBe("6일, 7일, 16일, 17일, 26일, 27일이에요. 모두 여섯 날이에요.");
    expect(sonnalFacts(KO, calendar)).toEqual([
      "주말과 겹치는 날은 16일 토요일과 17일 일요일이에요.",
      "음력으로는 11월 24일부터 12월 24일까지예요. 음력 12월 1일은 이달 8일이에요.",
      "음력 11월은 30일까지 있어 29일과 30일이 이틀 이어서 손 없는 날이에요.",
    ]);
  });

  it("음력 달이 29일까지면 30일이 없다고 적는다", () => {
    expect(sonnalFacts(KO, sonnalCalendar("2027-03"))).toContain(
      "음력 1월은 29일까지라 30일이 없어요. 그래서 그달 끝에는 손 없는 날이 하루뿐이에요.",
    );
  });

  it("어느 두 달도 글이 같지 않고 빈 값이 섞이지 않는다", () => {
    const texts = SONNAL_MONTHS.map((month) => {
      const calendar = sonnalCalendar(month);
      return [sonnalLead(KO, calendar), ...sonnalFacts(KO, calendar)].join("\n");
    });
    expect(new Set(texts).size).toBe(SONNAL_MONTHS.length);
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|null/);
  });

  it("규칙 글은 택일 화면의 것을 그대로 쓴다", () => {
    const rule = taekilRuleLines("move").find(({ key }) => key === "son")?.text;
    expect(KO.sonnal.rule).toBe(rule);
    expect(rule).toBe("손 없는 날은 음력 날짜의 끝자리가 9나 0인 날이에요.");
  });
});

describe.each(["en", "ja", "zh-hant", "th", "vi"] as const)("%s 의 달마다의 글", (locale) => {
  const copy = dateToolCopy(locale);

  it("채우지 못한 자리와 한글이 없고 달마다 다르다", () => {
    const texts = SONNAL_MONTHS.map((month) => {
      const calendar = sonnalCalendar(month);
      return [sonnalLead(copy, calendar), ...sonnalFacts(copy, calendar)].join("\n");
    });
    expect(new Set(texts).size).toBe(SONNAL_MONTHS.length);
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|null|[{}]|[가-힣]/);
  });
});

it("영어 날짜에는 서수를 붙인다", () => {
  const facts = sonnalFacts(dateToolCopy("en"), sonnalCalendar("2027-01"));
  expect(facts[0]).toBe("On a weekend: Saturday the 16th and Sunday the 17th.");
  expect(sonnalFacts(dateToolCopy("en"), sonnalCalendar("2027-08"))[0]).toContain("Sunday the 1st");
});

describe("달 목록", () => {
  it("2026년 12월부터 2027년 12월까지 열셋이다", () => {
    expect(SONNAL_MONTHS).toHaveLength(13);
    expect([SONNAL_MONTHS[0], SONNAL_MONTHS.at(-1)]).toEqual(["2026-12", "2027-12"]);
  });

  it.each(["2026-11", "2028-01", "2027-1", "2027-13", "2027-00", "27-01", "2027-01-01", " 2027-01", "abc", ""])(
    "목록 밖이거나 꼴이 다른 %j 는 받지 않는다",
    (value) => {
      expect(sonnalMonthOf(value)).toBeNull();
    },
  );

  it("양 끝 달에서는 앞이나 뒤가 없다", () => {
    expect(sonnalNeighbors("2026-12")).toEqual({ previous: null, next: "2027-01" });
    expect(sonnalNeighbors("2027-12")).toEqual({ previous: "2027-11", next: null });
  });
});
