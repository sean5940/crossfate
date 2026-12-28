// @vitest-environment node
/** 영어 태국 점성술 해설의 보기와 물음에 적은 값을 엔진과 화면 이름에서 다시 얻어 견준다. */
import { computeAll, computeThai, type BirthInput, type ThaiDayKey } from "@crossfate/engines";
import { luckyItems, thaiDayNames, thaiHouseName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { THAI_RULES } from "../../../../../../packages/axes/src/rules/thai";
import { TAKSA_CYCLE } from "../../../../../../packages/engines/src/thai/data";

import { birthIn, writtenIn } from "./person";

const { tables, text, answers } = writtenIn("en", "thai");

const thai = (input: BirthInput) => computeThai(input).raw;
const lucky = (input: BirthInput) => luckyItems(computeAll(input, new Date("2026-12-28T00:00:00Z")), "en");
const dayOf = (date: string, time: string | null) => thai(birthIn("en", { date, time })).day.key;
const names = (key: ThaiDayKey) => thaiDayNames(key, "en");

const night = thai(birthIn("en"));
const noon = thai(birthIn("en", { time: "12:00" }));

describe("영어 태국 점성술 해설의 보기", () => {
  it("그날은 수요일이고 19시 20분은 밤 수요일이다", () => {
    expect(new Date("1995-04-12T00:00:00Z").getUTCDay()).toBe(3);
    expect(night.day.key).toBe("wedNight");
    expect(text).toContain(`The guardian is ${names("wedNight").planet}, not ${names("wed").planet}.`);
  });

  it("여덟 궁의 표가 엔진과 같다", () => {
    expect(tables[0]!.rows.map(([house, day, planet]) => [/\((.+)\)/.exec(house!)?.[1], day, planet])).toEqual(
      night.chart.map(({ house, day }) => [thaiHouseName(house, "en"), names(day.key).name, names(day.key).planet]),
    );
  });

  it("요일을 도는 차례가 엔진과 같다", () => {
    const order = TAKSA_CYCLE.map((key) => ({ wed: "Wednesday day", wedNight: "Wednesday night" })[key as string] ?? names(key).name);
    expect(text).toContain(`a fixed circle: ${order.join(", ")}, then ${order[0]} again`);
  });

  it("밤 수요일에 난 사람은 해와 도시가 달라도 표가 같다", () => {
    for (const [date, time] of [["1988-03-09", "18:00"], ["2003-07-17", "05:59"]] as const) {
      expect(thai(birthIn("en", { date, time })).chart).toEqual(night.chart);
      expect(thai(birthIn("th", { date, time })).chart).toEqual(night.chart);
    }
  });

  it("재물 궁과 기반 궁의 행성과 미는 힘과 판정이 본문과 같다", () => {
    const { sri, mula } = night.byHouse;
    expect(text).toContain(`The ${names(sri.day.key).planet} is in the wealth house and ${names(mula.day.key).planet} is in the foundations house`);
    expect([sri.day.traits.outward, mula.day.traits.outward]).toEqual([-1, 2]);
    expect(THAI_RULES.B2!(night).score).toBeLessThan(0);
  });

  it("방향과 색과 수가 결과 화면과 같다", () => {
    const { direction, color, avoidColor, number } = lucky(birthIn("en"));
    expect(text).toContain(`${direction} is where Wednesday night sits`);
    expect(text).toContain(`${avoidColor} is the color to avoid because it belongs to ${names(night.byHouse.kalakini.day.key).name}`);
    expect(names(night.byHouse.kalakini.day.key).color).toBe(avoidColor);
    expect(text).toContain(`${color} and the number ${number} are the ones`);
  });

  it("같은 날 낮 12시에 났을 때의 값이 본문과 같다", () => {
    expect(noon.day.key).toBe("wed");
    noon.chart.forEach(({ day }, at) => expect(day.key).not.toBe(night.chart[at]!.day.key));
    const planet = (house: "boriwan" | "sri" | "mula") => names(noon.byHouse[house].day.key).planet;
    expect(text).toContain(`${planet("boriwan")} would take the followers house, ${planet("sri")} would move to wealth and ${planet("mula")} to foundations`);
    const { direction, color, avoidColor, number } = lucky(birthIn("en", { time: "12:00" }));
    expect(text).toContain(`The lucky color would be ${color.toLowerCase()}, the direction ${direction.toLowerCase()} and the number ${number}, with ${avoidColor.toLowerCase()} to avoid`);
    expect(noon.byHouse.mula.day.traits.outward).toBeGreaterThan(0);
    expect(noon.byHouse.sri.day.traits.outward).toBeLessThan(0);
    expect(THAI_RULES.B2!(noon).score).toBeLessThan(0);
  });
});

describe("영어 태국 점성술 해설의 물음", () => {
  it("밤 수요일이 시작하고 끝나는 시각이 엔진과 같다", () => {
    expect(["17:59", "18:00"].map((time) => dayOf("1995-04-12", time))).toEqual(["wed", "wedNight"]);
    expect(["03:00", "05:59", "06:00"].map((time) => dayOf("1995-04-13", time))).toEqual(["wedNight", "wedNight", "thu"]);
    for (const part of ["starts at 6 PM on Wednesday", "just before 6 AM on Thursday", "At 5:59 PM on Wednesday", "at 3 AM on Thursday"]) expect(answers[0]).toContain(part);
    expect(answers[0]).toContain(`${{ 8: "eight" }[TAKSA_CYCLE.length]} guardians`);
  });

  it("새벽에 났을 때와 시각을 비웠을 때의 요일이 엔진과 같다", () => {
    expect(["03:00", "05:59", "06:00", null].map((time) => dayOf("1995-04-12", time))).toEqual(["tue", "tue", "wed", "wed"]);
    expect([dayOf("1995-04-14", "05:59"), dayOf("1995-04-14", null)]).toEqual(["thu", "fri"]);
    expect(answers[1]).toContain("born at 3 AM on a Wednesday counts as a Tuesday birth with us, and from 6 AM on it's Wednesday");
  });

  it("밤 수요일의 색과 피할 색이 화면과 같다", () => {
    expect(answers[2]).toContain(`and we use ${names("wedNight").color.toLowerCase()}.`);
    expect(answers[2]).toContain(`For Wednesday night that's ${names("wedNight").avoidColor.toLowerCase()}`);
  });
});
