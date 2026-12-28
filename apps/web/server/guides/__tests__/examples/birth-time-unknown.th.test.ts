/** 태국어 「ดูดวงไม่รู้เวลาเกิด」 글의 표와 방콕 숫자를 엔진과 태국어 이름에서 다시 얻어 견준다. */
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, pillarClock, SIGNS, type BirthInput } from "@crossfate/engines";
import { branchName, signName, stemName, typeNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

const EXAMPLE = "2000-09-21";
const SEOUL = { country: "KR", city: "1835848", name: "โซล", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const BANGKOK = { country: "TH", city: "1609350", name: "กรุงเทพมหานคร", lat: "13.754", lon: "100.501", tz: "Asia/Bangkok" };
const NAMES = typeNames("th");

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "birth-time-unknown")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

function birth(date: string, time: string | undefined, place: typeof SEOUL): BirthInput {
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === undefined, place });
  if (!parsed.ok) throw new Error(`${date} ${time}: ${parsed.error}`);
  return parsed.input;
}
const pillar = (name: string | null) => (name === null ? "" : stemName(name.charAt(0), "th") + branchName(name.charAt(1), "th"));
const sign = (ko: string) => signName(SIGNS.findIndex((s) => s.ko === ko), "th").replace(/^ราศี/, "");
const distinct = (values: readonly string[]) => [...new Set(values)];

function valuesAt(time?: string) {
  const input = birth(EXAMPLE, time, SEOUL);
  const { year, month, day, hour } = computePillars(input);
  const { asc } = computeWestern(input).raw;
  return { year: pillar(year), month: pillar(month), day: pillar(day), hour: pillar(hour), asc: asc ? sign(asc.sign.ko) : "", type: NAMES[computeAxes(input).typeKey]!.name };
}

describe("태국어 birth-time-unknown 보기", () => {
  const day = Array.from({ length: 24 }, (_, hour) => valuesAt(`${String(hour).padStart(2, "0")}:00`));

  it("시각마다 나온 시주·상승궁·유형이 표와 같다", () => {
    const rows = Array.from({ length: 12 }, (_, i) => {
      const pair = [day[i * 2]!, day[i * 2 + 1]!];
      const join = (pick: (value: (typeof day)[number]) => string) => distinct(pair.map(pick)).join(", ");
      return [`${i * 2}, ${i * 2 + 1} น.`, join(({ hour }) => hour), join(({ asc }) => asc), join(({ type }) => type)];
    });
    expect(tables[1]).toEqual(rows);
  });

  it("바뀌지 않는 기둥과 시각을 비운 유형이 글과 같다", () => {
    expect(distinct(day.map(({ year, month }) => `เสาปี${year}กับเสาเดือน${month}`)).map((said) => text.includes(said))).toEqual([true]);
    expect(day.filter((value) => value.day === day[12]!.day)).toHaveLength(23);
    expect(text).toContain(`เสาวันเป็น${day[12]!.day} 23 ครั้ง มีแค่ตอน 0 น. ตรงที่ได้${day[0]!.day}`);
    const unknown = valuesAt();
    expect(text).toContain(`ถ้าไม่ใส่เวลาจะได้ “${unknown.type}” ซึ่งตรงกับ ${day.filter(({ type }) => type === unknown.type).length} ครั้งจาก 24 ครั้ง`);
    expect(distinct(day.slice(16).map(({ type }) => type))).toEqual(["กระรอกริมธาร"]);
    expect(new Set(day.map(({ type }) => type)).size).toBe(5);
  });

  it("절기가 드는 날의 월주가 글과 같다", () => {
    const month = (time?: string) => pillar(computePillars(birth("2000-09-07", time, SEOUL)).month);
    expect(text).toContain(`คนที่เกิดก่อนนั้นได้เสาเดือน${month("16:58")} คนที่เกิดหลังจากนั้นได้${month("16:59")}`);
    expect(month()).toBe(month("16:59"));
  });

  it("0시 정각은 서울에서 23시 27분, 방콕에서 23시 42분이다", () => {
    const clockAt = (place: typeof SEOUL) => pillarClock(birth(EXAMPLE, "00:00", place));
    expect([clockAt(SEOUL), clockAt(BANGKOK)].map((at) => [at?.date, at?.time])).toEqual([["2000-09-20", "23:27"], ["2000-09-20", "23:42"]]);
    expect(pillar(computePillars(birth(EXAMPLE, "00:00", BANGKOK)).day)).toBe(day[0]!.day);
    expect(text).toContain("จะเป็น 23.27 น. ของคืนก่อน");
    expect(text).toContain("จะกลายเป็น 23.42 น.");
  });
});
