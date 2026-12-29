// @vitest-environment node
/** 손 없는 날 모음 쪽의 개수와 날짜를 한국천문연구원 음력에서 다시 세어 견주고, 여섯 언어의 글이 다 채워지는지 본다. */
import { readFileSync } from "node:fs";

import type { DateKey } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { CALENDAR_2027 } from "@/content/calendar";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";

import { sentenceGap } from "../sonnal";
import {
  sonnalCalendars,
  sonnalCustoms,
  sonnalDirectionNote,
  sonnalDirections,
  sonnalMixUps,
  sonnalNext,
  sonnalOverlap,
  sonnalYearCounts,
} from "../sonnal-year";

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const satisfies readonly AppLocale[];
const KO = dateToolCopy("ko");
const CALENDARS = sonnalCalendars();

/** https://astro.kasi.re.kr/life/solc 에서 받아 둔 하루마다의 음력이다. */
const KASI = JSON.parse(
  readFileSync(new URL("../../../../../test/acceptance/manse-daily-taekil/fixtures/kasi-2027.json", import.meta.url), "utf8"),
) as { date: string; lunar: { day: number } }[];

/** 보이지 않는 줄바꿈 막기 글자를 걷어 읽는 글로 견준다. */
const plain = (text: string) => text.replaceAll("\u00a0", " ").replaceAll("\u2060", "");

/** 화면이 링크로 이어 그리는 두 문장을 한 글로 편다. */
const nextText = (locale: AppLocale, today: string) =>
  sonnalNext(locale, CALENDARS, today as DateKey)
    .map(({ sentence, date }) => sentence.replace("{date}", date))
    .reduce((joined, next) => `${joined}${sentenceGap(joined)}${next}`, "")
    .trimStart();

const endsInNineOrZero = (day: number) => [9, 0].includes(day % 10);

/** 음력 끝자리가 9나 0인 2027년의 날이다. 우리 계산을 거치지 않는다. */
const SON_FREE = KASI.filter(({ date, lunar }) => date.startsWith("2027-") && endsInNineOrZero(lunar.day)).map(({ date }) => date);

const DAY_MS = 24 * 60 * 60 * 1000;
const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const nextDate = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);
const monthDay = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;

describe("한 해에서 센 값", () => {
  it("전체와 주말 개수가 천문연구원 음력에서 센 것과 같다", () => {
    const weekend = SON_FREE.filter((date) => [0, 6].includes(weekdayOf(date)));
    expect(sonnalYearCounts(CALENDARS)).toEqual({ year: 2027, total: SON_FREE.length, weekend: weekend.length });
    expect([SON_FREE.length, weekend.length]).toEqual([68, 17]);
  });

  it("토요일과 일요일 줄에 그 요일의 날을 빠짐없이 적는다", () => {
    const { weekdays } = sonnalOverlap("ko", CALENDARS);
    expect(weekdays).toEqual([
      { name: "토요일", dates: SON_FREE.filter((date) => weekdayOf(date) === 6).map(monthDay) },
      { name: "일요일", dates: SON_FREE.filter((date) => weekdayOf(date) === 0).map(monthDay) },
    ]);
  });

  it("이틀 모두 손 없는 날인 주말은 둘이고 달을 걸치지 않는다", () => {
    const pairs = SON_FREE.filter((date) => weekdayOf(date) === 6 && SON_FREE.includes(nextDate(date)));
    expect(pairs).toEqual(["2027-01-16", "2027-11-06"]);
    expect(sonnalOverlap("ko", CALENDARS).facts.map(plain)).toEqual([
      "2027년의 손 없는 날은 모두 68번이고 그 가운데 17번이 토요일이나 일요일이에요.",
      "이틀 모두 손 없는 날인 주말은 1월 16일과 17일, 11월 6일과 7일이에요.",
    ]);
    // 태국어는 두 날과 달이 한 줄에 붙어 있어야 읽힌다.
    expect(sonnalOverlap("th", CALENDARS).facts[1]).toContain("16-\u206017\u00a0");
  });

  it("공휴일 줄은 달력 자료의 공휴일과 겹치는 날이다", () => {
    const dates = CALENDAR_2027.holidays.filter(({ date }) => SON_FREE.includes(date)).map(({ date }) => date);
    expect(dates).toEqual(["2027-02-06", "2027-05-05", "2027-10-09", "2027-12-27"]);
    expect(sonnalOverlap("ko", CALENDARS).holidays).toEqual([
      "2월 6일 설 연휴",
      "5월 5일 어린이날",
      "10월 9일 한글날",
      "12월 27일 성탄절 대체공휴일",
    ]);
  });

  it("양력 끝자리까지 9나 0인 날과 가장 많이 든 달을 바르게 센다", () => {
    const counts = Array.from({ length: 12 }, (_, index) => {
      const month = `2027-${String(index + 1).padStart(2, "0")}`;
      return SON_FREE.filter((date) => date.startsWith(month)).length;
    });
    expect(counts).toEqual([6, 6, 5, 6, 5, 6, 5, 7, 5, 5, 6, 6]);
    expect(SON_FREE.filter((date) => endsInNineOrZero(Number(date.slice(8))))).toHaveLength(10);
    const [lunar, length] = sonnalMixUps(KO, CALENDARS);
    expect(lunar).toContain("손 없는 날은 10번뿐이에요.");
    expect(length).toContain("2027년 달력에서는 8월이 7번으로 가장 많아요.");
  });
});

describe("가장 가까운 날", () => {
  it.each([
    ["2026-12-29", "가장 가까운 손 없는 날은 1월 6일 수요일이에요. 주말로는 1월 16일 토요일이 가장 가까워요."],
    ["2027-01-07", "오늘 1월 7일 목요일은 손 없는 날이에요. 주말로는 1월 16일 토요일이 가장 가까워요."],
    ["2027-01-08", "가장 가까운 손 없는 날은 1월 16일 토요일이에요."],
    ["2027-01-16", "오늘 1월 16일 토요일은 손 없는 날이에요."],
    ["2027-12-27", "오늘 12월 27일 월요일은 손 없는 날이에요."],
  ])("%s 에 열면 「%s」", (today, expected) => {
    expect(nextText("ko", today)).toBe(expected);
  });

  it("쪽을 연 달이 다 지나면 아무 말도 하지 않는다", () => {
    expect(sonnalNext("ko", CALENDARS, "2027-12-28")).toEqual([]);
  });
});

describe("손이 있는 쪽", () => {
  it("음력 서른 날이 한 번씩 들고 어느 쪽에도 없는 날이 곧 손 없는 날이다", () => {
    const rows = sonnalDirections(KO).map(({ side, days }) => ({ side, days: (days.match(/\d+/g) ?? []).map(Number) }));
    const all = Array.from({ length: 30 }, (_, index) => index + 1);
    expect(rows.flatMap(({ days }) => days).sort((a, b) => a - b)).toEqual(all);
    expect(rows.find(({ side }) => side === "none")?.days).toEqual(all.filter(endsInNineOrZero));
  });

  it("한국민속대백과사전이 적은 방향과 같다", () => {
    expect(sonnalDirections(KO).map(({ name, days }) => `${name} ${days}`)).toEqual([
      "동쪽 1, 2, 11, 12, 21, 22일",
      "남쪽 3, 4, 13, 14, 23, 24일",
      "서쪽 5, 6, 15, 16, 25, 26일",
      "북쪽 7, 8, 17, 18, 27, 28일",
      "어느 쪽에도 없음 9, 10, 19, 20, 29, 30일",
    ]);
    expect(sonnalDirectionNote(KO)).toContain("동쪽으로 이사한다면 음력 1, 2, 11, 12, 21, 22일을 빼는 식이에요.");
  });
});

it("한식 문장은 그해 한식이 음력으로도 손 없는 날일 때만 맞는다", () => {
  const hansik = CALENDAR_2027.folk.find(({ key }) => key === "hansik")?.date ?? "";
  expect(SON_FREE).toContain(hansik);
  expect(plain(sonnalCustoms(KO).join(" "))).toContain("2027년 한식은 4월 6일이고 음력 날짜로도 손 없는 날이에요.");
});

describe.each(LOCALES)("%s 의 글", (locale) => {
  const copy = dateToolCopy(locale);

  it("채우지 못한 자리와 이모지가 없고 다른 언어에 한글이 남지 않는다", () => {
    const { facts, weekdays, holidays } = sonnalOverlap(locale, CALENDARS);
    const texts = [
      ...["2026-12-01", "2027-01-07", "2027-06-13"].map((today) => nextText(locale, today)),
      ...facts,
      ...weekdays.flatMap(({ name, dates }) => [name, ...dates]),
      ...holidays,
      ...sonnalMixUps(copy, CALENDARS),
      ...sonnalDirections(copy).flatMap(({ name, days }) => [name, days]),
      sonnalDirectionNote(copy),
      ...sonnalCustoms(copy),
    ];
    for (const text of texts) {
      expect(text).not.toBe("");
      expect(text).not.toMatch(/undefined|NaN|null|[{}]|\p{Extended_Pictographic}/u);
      if (locale !== "ko") expect(text).not.toMatch(/[가-힣]/);
    }
    expect(copy.sonnal.customs).toHaveLength(KO.sonnal.customs.length);
  });
});
