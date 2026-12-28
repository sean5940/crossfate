// 일본어 「서양 점성술」 쪽의 보기와 물음에 적은 각도와 별자리를 도쿄로 다시 셈해 견준다. 한자는 이름 자료로 만든다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeWestern, sunLongitude, SIGNS } from "@crossfate/engines";
import { axisNames, bodyName, signName, westernElementName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { numbersOf } from "../../../guides/__tests__/examples/ja-example";
import { birthIn, PERSON, writtenIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-12-28T00:00:00Z");
const page = writtenIn("ja", "western");
const paragraphs = page.text.split("\n");
const [boundary, ophiuchus, threeSigns] = page.answers;

type Change = Parameters<typeof birthIn>[1];
const sky = (change: Change = {}, lang: "ja" | "en" = "ja") => computeWestern(birthIn(lang, change)).raw;
const nameOf = ({ index }: { index: number }) => signName(index, "ja");
const [ARIES, VIRGO, LIBRA, SCORPIO, SAGITTARIUS] = [0, 5, 6, 7, 8];
const scoreOf = (id: string, change: Change = {}) =>
  crossRead(computeAll(birthIn("ja", change), NOW)).verdicts.find(({ axis }) => axis.id === id)!.scores.find(({ system }) => system === "western")!.score;

describe("ja 서양 점성술 보기", () => {
  const mine = sky();
  const degrees = [mine.sun, mine.moon, mine.asc!].map(({ longitude }) => Math.floor(longitude));

  it("표의 각도와 별자리가 엔진과 같다", () => {
    const [hour, minute] = PERSON.time.split(":").map(Number);
    const date = PERSON.date.split("-").map(Number);
    expect(numbersOf(paragraphs[0]!)).toEqual([...date, hour! - 12, minute]);
    expect(numbersOf(page.tables[0]!.caption)).toEqual([...date, hour, minute]);
    const bodies = [["sun", mine.sun], ["moon", mine.moon], ["asc", mine.asc!]] as const;
    expect(page.tables[0]!.rows.map(([body, degree, sign]) => [body, ...numbersOf(degree!), sign])).toEqual(bodies.map(([body, { sign }], i) => [bodyName(body, "ja"), degrees[i], nameOf(sign)]));
  });

  it("각도를 30으로 나누는 셈이 엔진과 같다", () => {
    const moon = degrees[1]!;
    expect(numbersOf(paragraphs[1]!)).toEqual([0, 1, 30, 30, moon, 30, Math.floor(moon / 30), moon % 30, moon % 30]);
    expect(mine.moon.sign.index).toBe(Math.floor(moon / 30));
    expect(paragraphs[1]).toContain(signName(mine.moon.sign.index - 1, "ja"));
    expect(paragraphs[1]).toContain(nameOf(mine.moon.sign));
  });

  it("달이 처녀자리에 머문 날과 상승점이 바뀌는 시각이 엔진과 같다", () => {
    const moonAt = (date: string, time: string) => sky({ date, time }).moon.sign.index;
    expect([moonAt("1995-04-11", "18:00"), moonAt("1995-04-11", "23:59")]).toEqual([VIRGO - 1, VIRGO]);
    expect([moonAt("1995-04-12", "00:00"), moonAt("1995-04-12", "23:59")]).toEqual([VIRGO, VIRGO]);
    expect([moonAt("1995-04-14", "00:00"), moonAt("1995-04-14", "05:00")]).toEqual([VIRGO, LIBRA]);
    expect(sky({ time: null }).moon.sign.index).toBe(VIRGO);
    expect(["19:00", "19:40"].map((time) => sky({ time }).asc!.sign.index)).toEqual([SCORPIO, SCORPIO]);
    expect(sky({ time: "18:20" }).asc!.sign.index).toBe(LIBRA);
    expect(numbersOf(paragraphs[2]!)).toEqual([4, 11, 14, 12, 20, 1, 18, 20]);
    for (const sign of [VIRGO, SCORPIO, LIBRA]) expect(paragraphs[2]).toContain(signName(sign, "ja"));
  });

  it("세 별자리의 성질과 견준 답이 엔진과 같다", () => {
    const signs = [mine.sun.sign, mine.moon.sign, mine.asc!.sign];
    expect(signs.map(({ mode }) => mode)).toEqual(["활동", "변통", "고정"]);
    for (const sign of signs) expect(paragraphs[3]).toContain(`${nameOf(sign)}\u306f${westernElementName(sign.element, "ja")}`);
    expect(paragraphs[3]).toContain(`${westernElementName(SIGNS[LIBRA]!.element, "ja")}\u306e${signName(LIBRA, "ja")}`);
    expect(numbersOf(paragraphs[3]!)).toEqual([1]);
    expect(Math.abs(scoreOf("A1"))).toBe(0);
    expect(scoreOf("A1", { time: "18:20" })).toBeGreaterThan(0);
    expect(paragraphs[3]).toContain(axisNames("A1", "ja").label);
  });
});

describe("ja 서양 점성술 물음", () => {
  const sunAt = (date: string, time: string, lang: "ja" | "en" = "ja") => sky({ date, time }, lang).sun.sign.index;
  /** 그날 안에 전갈자리로 바뀌는지 본다. */
  const startsOn = (date: string) => sunAt(date, "00:00") === LIBRA && sunAt(date, "23:59") === SCORPIO;

  it("전갈자리가 시작한 날이 해와 나라마다 다르다", () => {
    expect(numbersOf(boundary!)).toEqual([1995, 10, 24, 1996, 10, 23, 10, 23, 1995, 1996, 1995, 10, 23]);
    expect([startsOn("1995-10-24"), startsOn("1996-10-23")]).toEqual([true, true]);
    expect([sunAt("1995-10-23", "00:00"), sunAt("1995-10-23", "23:59")]).toEqual([LIBRA, LIBRA]);
    expect([sunAt("1995-10-23", "00:00", "en"), sunAt("1995-10-23", "23:59", "en")]).toEqual([LIBRA, SCORPIO]);
    for (const sign of [LIBRA, SCORPIO]) expect(boundary).toContain(signName(sign, "ja"));
  });

  it("뱀주인자리 앞을 지나는 동안 태어난 사람은 모두 사수자리다", () => {
    expect(numbersOf(ophiuchus!)).toEqual([30, 11, 30, 12, 18]);
    for (const year of [1980, 1995, 2010]) for (const day of ["11-30", "12-08", "12-18"]) expect(sunAt(`${year}-${day}`, "12:00")).toBe(SAGITTARIUS);
    expect(ophiuchus).toContain(signName(SAGITTARIUS, "ja"));
    // 국제천문연맹 경계의 황경은 2000년 분점으로 약 247.6도와 266.2도다. 글의 두 날짜가 그 언저리인지 본다.
    const julian = (date: string) => Date.parse(date) / 86_400_000 + 2_440_587.5;
    expect(Math.abs(sunLongitude(julian("2000-11-30")) - 247.6)).toBeLessThan(1.5);
    expect(Math.abs(sunLongitude(julian("2000-12-18")) - 266.2)).toBeLessThan(1.5);
  });

  it("하나만 보는 두 항목과 시각을 모를 때가 엔진과 같다", () => {
    expect(sky().moon.sign.element).toBe("흙");
    expect(scoreOf("C4")).toBe(-1);
    // 상승점이 다른 별자리여도 달만 보는 항목은 그대로이고 상승점을 보는 항목은 바뀐다.
    expect(scoreOf("C4", { time: "18:20" })).toBe(-1);
    expect(scoreOf("D3", { time: "18:20" })).not.toBe(scoreOf("D3"));
    // 시각을 모르면 태양의 양자리(불)로 읽는다.
    expect(sky({ time: null }).asc).toBeNull();
    expect(sky({ time: null }).sun.sign.index).toBe(ARIES);
    expect(scoreOf("D3", { time: null })).toBe(2);
    for (const id of ["C4", "D3"] as const) expect(threeSigns).toContain(axisNames(id, "ja").label);
    expect(threeSigns).toContain(axisNames("C4", "ja").negative);
    expect(threeSigns).toContain(signName(VIRGO, "ja"));
  });
});
