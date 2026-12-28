// 베트남어 「태어난 시각을 모를 때」 글의 표를 엔진과 베트남어 화면의 이름으로 다시 얻는다. 열 해를 센 비율은 한국어 시험이 센다.
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, pillarClock, SIGNS, type BirthInput } from "@crossfate/engines";
import { signName, typeNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

const EXAMPLE = "2000-09-21";
const SEOUL = { country: "KR", city: "1835848", name: "Seoul", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const HANOI = { country: "VN", city: "1581130", name: "Hà Nội", lat: "21.025", lon: "105.841", tz: "Asia/Bangkok" };
const SAIGON = { country: "VN", city: "1566083", name: "Ho Chi Minh City", lat: "10.823", lon: "106.63", tz: "Asia/Ho_Chi_Minh" };
const NAMES = dateToolScreenCopy("vi").names;
const TYPES = typeNames("vi");

const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "birth-time-unknown")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

function birth(time: string | undefined, place = SEOUL): BirthInput {
  const parsed = parseBirthFields({ date: EXAMPLE, time: time ?? "", unknownTime: time === undefined, place });
  if (!parsed.ok) throw new Error(`${time}: ${parsed.error}`);
  return parsed.input;
}
const pillarName = (pillar: string | null | undefined) => {
  const [stem, branch] = pillar as unknown as [keyof typeof NAMES.stems, keyof typeof NAMES.branches];
  return `${NAMES.stems[stem]} ${NAMES.branches[branch]}`;
};
const distinct = (values: readonly string[]) => [...new Set(values)].join(", ");

function valuesAt(time: string) {
  const input = birth(time);
  const { year, month, day, hour } = computePillars(input);
  const rising = computeWestern(input).raw.asc?.sign.ko;
  return {
    year: pillarName(year),
    month: pillarName(month),
    day: pillarName(day),
    hour: pillarName(hour),
    rising: signName(SIGNS.findIndex(({ ko }) => ko === rising), "vi"),
    type: TYPES[computeAxes(input).typeKey]!.name,
  };
}
const hours = Array.from({ length: 24 }, (_, hour) => valuesAt(`${String(hour).padStart(2, "0")}:00`));

describe("베트남어 시각 모를 때 글의 보기", () => {
  it("두 시간씩 묶은 표가 엔진과 같다", () => {
    expect(tables[1]).toEqual(Array.from({ length: 12 }, (_, row) => {
      const pair = [hours[row * 2]!, hours[row * 2 + 1]!];
      return [`${row * 2}, ${row * 2 + 1} giờ`, distinct(pair.map(({ hour }) => hour)), distinct(pair.map(({ rising }) => rising)), distinct(pair.map(({ type }) => type))];
    }));
  });

  it("스물네 번을 센 문장이 엔진과 같다", () => {
    expect(distinct(hours.map(({ year }) => year))).toBe("Canh Thìn");
    expect(distinct(hours.map(({ month }) => month))).toBe("Ất Dậu");
    expect(hours[0]?.day).toBe("Tân Tỵ");
    expect(distinct(hours.slice(1).map(({ day }) => day))).toBe("Nhâm Ngọ");
    const blank = TYPES[computeAxes(birth(undefined)).typeKey]!.name;
    expect(text).toContain(`kiểu người là “${blank}”, trùng với ${hours.filter(({ type }) => type === blank).length} trong 24 lần thử.`);
    expect(distinct(hours.slice(16).map(({ type }) => type))).toBe("Đuôi Sóc");
  });

  it("하노이와 호찌민의 0시 정각은 전날로 넘어가지 않는다", () => {
    for (const place of [HANOI, SAIGON]) {
      const clock = pillarClock(birth("00:00", place));
      expect(clock?.date).toBe(EXAMPLE);
      expect(clock?.correctionMinutes).toBeGreaterThan(2);
      expect(clock?.correctionMinutes).toBeLessThan(10);
    }
  });
});
