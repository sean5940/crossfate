// 영어 글 「Can I get my birth chart without birth time?」 의 표와 뉴욕 보기를 엔진으로 다시 얻는다. 열 해를 센 비율은 한국어 시험이 센다.
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, pillarClock, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName, typeNames } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000 });

const EXAMPLE = "2000-09-21";
const SEOUL = { country: "KR", city: "1835848", name: "Seoul", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const NEW_YORK = { country: "US", city: "5128581", name: "New York", lat: "40.714", lon: "-74.006", tz: "America/New_York" };
const NAMES = dateToolScreenCopy("en").names;
const TYPES = typeNames("en");

const body = getGuideArticles().find(({ lang, slug }) => lang === "en" && slug === "birth-time-unknown")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

function birth(date: string, time: string | undefined, place = SEOUL): BirthInput {
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === undefined, place });
  if (!parsed.ok) throw new Error(`${date} ${time}: ${parsed.error}`);
  return parsed.input;
}

const roman = (pillar: string) => {
  const [stem, branch] = pillar as unknown as [keyof typeof NAMES.stems, keyof typeof NAMES.branches];
  return `${NAMES.stems[stem]}-${NAMES.branches[branch]}`;
};
const sign = (ko: string | undefined) => signName(SIGNS.findIndex((s) => s.ko === ko), "en");
const distinct = <T>(values: readonly T[]): T[] => [...new Set(values)];

function valuesAt(time: string | undefined) {
  const input = birth(EXAMPLE, time);
  const { moon, asc } = computeWestern(input).raw;
  const { year, month, day, hour } = computePillars(input);
  return {
    pillars: [year, month, day].map(roman),
    hour: hour === null ? null : roman(hour),
    asc: asc ? sign(asc.sign.ko) : null,
    moon: sign(moon.sign.ko),
    type: TYPES[computeAxes(input).typeKey]!.name,
  };
}

describe("영어 birth-time-unknown 보기", () => {
  const day = Array.from({ length: 24 }, (_, hour) => valuesAt(`${String(hour).padStart(2, "0")}:00`));

  it("두 시간씩 묶은 표가 엔진과 같다", () => {
    const rows = Array.from({ length: 12 }, (_, row) => {
      const hours = [row * 2, row * 2 + 1];
      const pair = hours.map((hour) => day[hour]!);
      const time = `${hours.map((hour) => (hour % 12 === 0 ? 12 : hour % 12)).join(", ")} ${row < 6 ? "AM" : "PM"}`;
      return [time, distinct(pair.map(({ hour }) => hour)).join(", "), distinct(pair.map(({ asc }) => asc)).join(", "), distinct(pair.map(({ type }) => type)).join(", ")];
    });
    expect(tables[1]).toEqual(rows);
  });

  it("바뀌지 않는 기둥과 달과 시각을 비운 유형이 본문과 같다", () => {
    expect(distinct(day.map(({ pillars }) => pillars.slice(0, 2).join(" ")))).toEqual(["Gyeong-jin Eul-yu"]);
    expect(day.map(({ pillars }) => pillars[2])).toEqual(["Sin-sa", ...Array.from({ length: 23 }, () => "Im-o")]);
    expect([distinct(day.slice(0, 14).map(({ moon }) => moon)), distinct(day.slice(14).map(({ moon }) => moon))]).toEqual([["Gemini"], ["Cancer"]]);
    expect(text).toContain("from Gemini into Cancer between 1 PM and 2 PM");
    const unknown = valuesAt(undefined).type;
    expect(text).toContain(`the type is ${unknown}, and ${day.filter(({ type }) => type === unknown).length} of the 24 hours`);
    expect(distinct(day.slice(16).map(({ type }) => type))).toEqual(["Spring Brook Squirrel"]);
  });

  it("0시를 해에 맞추면 서울은 전날 밤 11시 27분, 뉴욕은 11시 3분이다", () => {
    expect(pillarClock(birth(EXAMPLE, "00:00"))).toMatchObject({ date: "2000-09-20", time: "23:27" });
    expect(pillarClock(birth(EXAMPLE, "00:00", NEW_YORK))).toMatchObject({ date: "2000-09-20", time: "23:03" });
    expect(text).toContain("In New York on that same September date it's 11:03 PM");
  });

  it("0시와 23시 59분의 달 별자리가 같은 날은 하루 내내 같다", () => {
    for (let ms = Date.UTC(1991, 0, 1); ms <= Date.UTC(2000, 11, 31); ms += 86_400_000) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const moonAt = (time: string) => computeWestern(birth(date, time)).raw.moon.sign.ko;
      const [first, last] = [moonAt("00:00"), moonAt("23:59")];
      if (first === last) expect(distinct(["06:00", "12:00", "18:00"].map(moonAt))).toEqual([first]);
    }
  });
});
