// @vitest-environment node
/** 영어 사주 해설의 보기와 물음에 적은 값을 엔진으로 다시 얻어 견준다. */
import { birthInstant, branchTenGod, computePillars, computeSajuBirth, daysToTerm, jieEntry, pillarClock, type BirthInput } from "@crossfate/engines";
import { branchName, stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { SAJU_RULES } from "../../../../../../packages/axes/src/rules/saju";
import { branchElement, stemElement, stemPolarity, type Branch, type Stem } from "../../../../../../packages/engines/src/saju/ganzhi";
import { tenGod } from "../../../../../../packages/engines/src/saju/tenGods";
import { dateToolScreenCopy } from "@/content/date-tools";
import { offsetAt } from "@/lib/geo/zone";

import { birthIn, CITIES, writtenIn } from "./person";

const NAMES = dateToolScreenCopy("en").names;
const { tables, text, answers } = writtenIn("en", "saju");

const split = (pillar: string | null): [Stem, Branch] => {
  if (pillar === null) throw new Error("기둥이 없다");
  return [pillar[0] as Stem, pillar[1] as Branch];
};
const roman = (pillar: string | null) => {
  const [stem, branch] = split(pillar);
  return `${NAMES.stems[stem]}-${NAMES.branches[branch]}`;
};
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const hhmm = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const clock = (minute: number) => `${Math.floor(minute / 60) % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${minute < 720 ? "AM" : "PM"}`;

const { year, month, day, hour } = computePillars(birthIn("en"));
const { raw } = computeSajuBirth(birthIn("en"));
const DAY_STEM = split(day)[0];
const luckOf = (gender: "male" | "female") => {
  const { luck, luckDirection } = computeSajuBirth(birthIn("en", { gender })).raw;
  if (luck === null) throw new Error("대운이 없다");
  return { luck, luckDirection };
};
const isWealth = (god: string) => god === "정재" || god === "편재";

describe("영어 사주 해설의 보기", () => {
  it("서머타임 한 시간을 빼고 해에 맞춘 시각이 본문과 같다", () => {
    const solar = pillarClock(birthIn("en"))!;
    const [january, birth] = [Date.UTC(1995, 0, 1), birthInstant(birthIn("en"))!.utcMs].map((ms) => offsetAt(CITIES.en.tz, ms)) as [number, number];
    expect(birth - january).toBe(60);
    expect(text).toContain("so we take an hour off");
    expect(solar.date).toBe("1995-04-12");
    const added = minutesOf(solar.time) + solar.seconds / 60 - (minutesOf("19:20") - 60);
    expect(added).toBeGreaterThan(3.9);
    expect(added).toBeLessThan(4);
    expect(text).toContain(`adds just under four minutes, which makes it ${clock(minutesOf(solar.time))}.`);
  });

  it("고친 시각은 yu 시이고 시계 그대로면 sul 시다", () => {
    // 표준시 자오선 위의 곳이라 시계가 곧 해의 시각이다.
    const onMeridian = (time: string): BirthInput => ({ date: "1995-04-12", time, lat: 0, lon: 135, tzOffsetMinutes: 540 });
    const branchOf = (input: BirthInput) => NAMES.branches[split(computePillars(input).hour)[1]];
    const minutes = Array.from({ length: 1440 }, (_, minute) => minute).filter((minute) => branchOf(onMeridian(hhmm(minute))) === branchOf(birthIn("en")));
    expect([minutes[0], minutes.at(-1)! + 1].map((minute) => clock(minute!))).toEqual(["5:00 PM", "7:00 PM"]);
    expect(text).toContain(`the hour called ${branchOf(birthIn("en"))}, from 5 PM to 7 PM`);
    expect(text).toContain(`the next hour, ${branchOf(onMeridian("19:20"))}, and the last two characters`);
    expect(computePillars(onMeridian("19:20")).hour!.split("").map((char, at) => char === hour![at])).toEqual([false, false]);
  });

  it("네 기둥과 일간이 본문과 같다", () => {
    expect(text).toContain(`${roman(year)} for the year, ${roman(month)} for the month, ${roman(day)} for the day and ${roman(hour)} for the hour`);
    const master = `yin ${NAMES.elements[stemElement(DAY_STEM)]}`;
    expect(stemPolarity(DAY_STEM)).toBe("음");
    expect(text).toContain(`${NAMES.stems[DAY_STEM]} is ${master}`);
    expect(tables[0]!.caption).toContain(`${NAMES.stems[DAY_STEM]} (${master})`);
  });

  it("일곱 글자의 이름과 오행과 십신이 표와 같다", () => {
    const top = (pillar: string | null) => {
      const [stem] = split(pillar);
      return [`${NAMES.stems[stem]}, ${NAMES.elements[stemElement(stem)]}`, NAMES.tenGods[tenGod(stemElement(DAY_STEM), stemPolarity(DAY_STEM), stemElement(stem), stemPolarity(stem))]];
    };
    const bottom = (pillar: string | null) => {
      const [, branch] = split(pillar);
      return [`${NAMES.branches[branch]}, ${NAMES.elements[branchElement(branch)]}`, NAMES.tenGods[branchTenGod(DAY_STEM, branch)]];
    };
    expect(tables[0]!.rows.map(([, character, relation]) => [character, relation!.split(":")[0]])).toEqual([top(year), bottom(year), top(month), bottom(month), bottom(day), top(hour), bottom(hour)]);
  });

  it("십신 묶음의 수와 안팎 판정이 본문과 같다", () => {
    const { 인성, 관성, 식상, 비겁, 재성 } = raw.groups;
    expect([raw.elements.금, 인성, raw.elements.화, 재성]).toEqual([4, 4, 0, 0]);
    expect(text).toContain("four of the seven are Metal");
    expect(text).toContain("There is no Fire at all");
    expect([인성 + 관성, 식상 + 비겁]).toEqual([5, 2]);
    expect(text).toContain("Five against two puts this person well on the inward side");
    expect(SAJU_RULES.A1!(raw).score).toBe(-2);
    expect(text).toContain("leaves Saju in the middle");
    expect(SAJU_RULES.B1!(raw).score).toBe(0);
  });

  it("대운 표와 방향이 엔진과 같다", () => {
    const [man, woman] = [luckOf("male"), luckOf("female")];
    const cell = ({ pillar, fromAge, toAge }: (typeof man.luck)[number]) => `${roman(pillar.stem + pillar.branch)}, ages ${fromAge} to ${toAge}`;
    expect(tables[1]!.rows.map((row) => row.slice(1))).toEqual([0, 1, 2].map((at) => [cell(man.luck[at]!), cell(woman.luck[at]!)]));
    expect([stemPolarity(split(year)[0]), man.luckDirection, woman.luckDirection]).toEqual(["음", "backward", "forward"]);
    expect(text).toContain(`The top character of this year pillar, ${NAMES.stems[split(year)[0]]}, is yin`);
    const tops = (luck: typeof man.luck) => luck.slice(0, 3).map(({ pillar }) => NAMES.elements[stemElement(pillar.stem)]);
    expect(text).toContain(`For the man, ${NAMES.stems[man.luck[2]!.pillar.stem]} is ${tops(man.luck)[2]}`);
    expect(man.luck.slice(0, 3).map(({ tenGod: god }) => isWealth(god))).toEqual([false, false, true]);
    expect(text).toContain(`first comes into the reading at ages ${man.luck[2]!.fromAge} to ${man.luck[2]!.toAge}.`);
    expect(tops(woman.luck)).toEqual(["Metal", "Water", "Water"]);
  });
});

describe("영어 사주 해설의 물음", () => {
  it("쌍둥이 답의 시주 구간이 엔진과 같다", () => {
    const same = Array.from({ length: 1440 }, (_, minute) => minute).filter((minute) => computePillars(birthIn("en", { time: hhmm(minute) })).hour === hour);
    expect(same).toHaveLength(120);
    expect(answers[0]).toContain(`from ${clock(same[0]!)} until just before ${clock(same.at(-1)! + 1)} on the clock`);
  });

  it("대운 시작 나이의 날수와 절기 날짜가 엔진과 같다", () => {
    const count = (direction: 1 | -1) => Math.abs(daysToTerm(1995, 4, 12, direction, birthIn("en").tzOffsetMinutes));
    const dayIn = (term: "cheongmyeong" | "ipha") => {
      const ms = jieEntry(1995, term).at.getTime();
      return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(ms + offsetAt(CITIES.en.tz, ms) * 60_000);
    };
    const [man, woman] = [luckOf("male").luck[0]!.fromAge, luckOf("female").luck[0]!.fromAge];
    expect(answers[1]).toContain(`the month pillar changed at Cheongmyeong (“clear and bright”) on ${dayIn("cheongmyeong")} and changes next at Ipha (“start of summer”), which came on ${dayIn("ipha")} in New York`);
    expect(answers[1]).toContain(`The man counts back ${count(-1)} days to the first and starts at ${man}.`);
    expect(answers[1]).toContain(`The woman counts forward ${count(1)} days to the second and starts at ${woman}.`);
    expect([count(-1), count(1)].map((days) => Math.round(days / 3))).toEqual([man, woman]);
  });

  it("일주의 두 이름이 화면의 이름과 같다", () => {
    const [stem, branch] = split(day);
    expect(answers[2]).toContain(`the day we call ${roman(day)} is ${stemName(stem, "en")}-${branchName(branch, "en")} in Mandarin`);
  });
});
