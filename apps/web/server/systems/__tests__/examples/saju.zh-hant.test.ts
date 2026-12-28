// @vitest-environment node
// 번체 사주 해설의 보기와 물음에 적은 값을 타이베이에서 태어난 사람으로 다시 셈해 견준다.
import { crossRead } from "@crossfate/axes";
import {
  BRANCH_MAIN_STEM,
  branchTenGod,
  computeAll,
  computePillars,
  computeSajuBirth,
  daysToTerm,
  jieEntry,
  pillarClock,
  type Branch,
  type Stem,
} from "@crossfate/engines";
import { branchName, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { numbersOf, TAIWAN_OFFSET, zhPillar } from "@/server/guides/__tests__/examples/zh-hant-example";

import { branchElement, stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { tenGod } from "../../../../../../packages/engines/src/saju/tenGods";

import { birthIn, PERSON, writtenIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const L = "zh-hant";
const NOW = new Date("2026-12-28T00:00:00Z");
const { tables, text, answers } = writtenIn(L, "saju");
const paragraphs = text.split("\n");
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const [hour, minute] = PERSON.time.split(":").map(Number) as [number, number];
const raw = computeSajuBirth(birthIn(L)).raw;
const all = (gender?: "male" | "female") => computeAll(birthIn(L, gender === undefined ? {} : { gender }), NOW);
const minutesOf = (time: string) => numbersOf(time).reduce((h, m) => h * 60 + m);
const clock = (total: number) => `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
/** 글은 저녁 시각을 열두 시간제로 적는다. */
const evening = (total: number) => [Math.floor(total / 60) - 12, total % 60];
const sameHanja = (stem: Stem) => `${stemName(stem, L)}${sajuElementName(stemElement(stem), L)}`;
const taiwanDay = (at: Date) => {
  const local = new Date(at.getTime() + TAIWAN_OFFSET * 60_000);
  return [local.getUTCMonth() + 1, local.getUTCDate()];
};

describe("zh-hant saju 의 보기", () => {
  it("네 기둥과 고친 시각이 엔진과 같다", () => {
    const corrected = pillarClock(birthIn(L))!.time;
    const shift = minutesOf(corrected) - minutesOf(PERSON.time);
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour - 12, minute, shift, hour - 12, minutesOf(corrected) % 60]);
    const pillars = computePillars(birthIn(L));
    const at = [pillars.year, pillars.month, pillars.day, pillars.hour].map((pillar) => paragraphs[0]!.indexOf(zhPillar(pillar)));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect(at).toEqual(at.toSorted((a, b) => a - b));
  });

  it("일주와 지지 본기의 보기가 엔진과 같다", () => {
    expect(paragraphs[1]).toContain(sameHanja(raw.day.stem));
    expect(paragraphs[1]).toContain(branchName(raw.year.branch, L));
    expect(paragraphs[1]).toContain(sameHanja(BRANCH_MAIN_STEM[raw.year.branch]));
  });

  it("일곱 글자의 오행과 십신 표가 엔진과 같다", () => {
    const stemRow = (stem: Stem) => [
      stemName(stem, L),
      sajuElementName(stemElement(stem), L),
      tenGodName(tenGod(stemElement(raw.day.stem), stemPolarity(raw.day.stem), stemElement(stem), stemPolarity(stem)), L),
    ];
    const branchRow = (branch: Branch) => [branchName(branch, L), sajuElementName(branchElement(branch), L), tenGodName(branchTenGod(raw.day.stem, branch), L)];
    const written = tables[0]!.rows.map((row) => [...row[1]!.normalize("NFKC").matchAll(/^(.)\((.)\)$/g)].flatMap((m) => [m[1], m[2]]).concat(row[2]!));
    expect(written).toEqual([
      stemRow(raw.year.stem),
      branchRow(raw.year.branch),
      stemRow(raw.month.stem),
      branchRow(raw.month.branch),
      branchRow(raw.day.branch),
      stemRow(raw.hour!.stem),
      branchRow(raw.hour!.branch),
    ]);
  });

  it("갈래마다 센 수와 치우침이 엔진과 같다", () => {
    const { groups, tenGods, elements } = raw;
    const outward = groups.비겁 + groups.식상;
    const inward = groups.관성 + groups.인성;
    expect(numbersOf(paragraphs[2]!)).toEqual([groups.비겁, groups.관성, groups.인성, groups.식상, outward, inward]);
    // 글은 같은 무리를 겁재로, 관을 정관으로, 식상을 식신으로 부른다.
    expect([tenGods.겁재, tenGods.정관, tenGods.식신]).toEqual([groups.비겁, groups.관성, groups.식상]);
    for (const god of ["겁재", "정관", "식신"]) expect(paragraphs[2]).toContain(tenGodName(god, L));
    const scoreOf = (axis: string) => crossRead(all()).verdicts.find((one) => one.axis.id === axis)!.scores.find((one) => one.system === "saju")!.score;
    expect(scoreOf("A1")).toBe(-1);

    expect(elements.화).toBe(0);
    expect([raw.wealthBalance.정재, raw.wealthBalance.편재]).toEqual([0, 0]);
    expect(numbersOf(paragraphs[3]!)).toEqual([raw.wealthBalance.정재, raw.wealthBalance.편재]);
    for (const god of ["정재", "편재"]) expect(paragraphs[3]).toContain(tenGodName(god, L));
    expect(scoreOf("B1")).toBe(0);
  });

  it("남녀의 대운 세 묶음과 방향이 엔진과 같다", () => {
    const luckOf = (gender: "male" | "female") => all(gender).saju.raw.luck!.slice(0, 3);
    const [male, female] = [luckOf("male"), luckOf("female")];
    const cell = (one: (typeof male)[number]) => [one.fromAge, zhPillar(`${one.pillar.stem}${one.pillar.branch}`)];
    const read = (text: string) => [numbersOf(text)[0], text.slice(-2)];
    expect(tables[1]!.rows.map((row) => [read(row[1]!), read(row[2]!)])).toEqual(male.map((one, i) => [cell(one), cell(female[i]!)]));

    expect(stemPolarity(raw.year.stem)).toBe("음");
    expect(paragraphs[4]).toContain(stemName(raw.year.stem, L));
    expect(paragraphs[4]).toContain(zhPillar(`${raw.month.stem}${raw.month.branch}`));
    expect(numbersOf(paragraphs[4]!)).toEqual([year]);
    expect([all("male").saju.raw.luckDirection, all("female").saju.raw.luckDirection]).toEqual(["backward", "forward"]);
    expect(numbersOf(paragraphs[5]!)).toEqual([female[0]!.fromAge - male[0]!.fromAge]);
    expect(all().saju.raw.luck).toBeNull();
    expect(paragraphs).toHaveLength(6);
  });
});

describe("zh-hant saju 의 물음", () => {
  it("여덟 글자가 그대로인 시각의 폭과 다음 시주가 엔진과 같다", () => {
    const mine = Object.values(computePillars(birthIn(L))).join();
    const same: number[] = [];
    for (let at = 0; at < 1440; at += 1) if (Object.values(computePillars(birthIn(L, { time: clock(at) }))).join() === mine) same.push(at);
    const [first, last] = [same[0]!, same.at(-1)!];
    expect(same).toHaveLength(last - first + 1);
    expect(numbersOf(answers[0]!)).toEqual([...evening(first), ...evening(last), ...evening(last + 1)]);
    expect(answers[0]).toContain(zhPillar(computePillars(birthIn(L, { time: clock(last + 1) })).hour));
  });

  it("대운 시작 나이를 센 날수와 절기 날짜가 엔진과 같다", () => {
    const [next, before] = [1, -1].map((direction) => Math.abs(daysToTerm(year, month, day, direction as 1 | -1, TAIWAN_OFFSET)));
    const age = (gender: "male" | "female") => all(gender).saju.raw.luck![0]!.fromAge;
    expect(numbersOf(answers[1]!)).toEqual([
      ...taiwanDay(jieEntry(year, "ipha").at),
      next,
      3,
      age("female"),
      ...taiwanDay(jieEntry(year, "cheongmyeong").at),
      before,
      3,
      age("male"),
    ]);
    expect([Math.round(next! / 3), Math.round(before! / 3)]).toEqual([age("female"), age("male")]);
  });

  it("밤 11시 30분 출생의 기둥과 11시에 날을 바꾸는 갈래의 기둥이 엔진과 같다", () => {
    expect(numbersOf(answers[2]!)).toEqual([11, 11, 30, 11]);
    const ours = computePillars(birthIn(L, { time: "23:30" }));
    // 11시에 날을 바꾸면 다음 날 자시와 같은 기둥이 된다.
    const others = computePillars(birthIn(L, { date: "1995-04-13", time: "00:30" }));
    const order = [ours.day, ours.hour, others.day, others.hour].map(zhPillar);
    const found = [...answers[2]!.matchAll(new RegExp(order.join("|"), "g"))].map(([hit]) => hit);
    expect(found).toEqual(order);
    for (const pillars of [ours, others]) expect(answers[2]).toContain(sameHanja(pillars.day[0] as Stem));
  });
});
