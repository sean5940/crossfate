// 일본어 「태국 점성술」 쪽의 보기와 물음에 적은 요일과 궁을 도쿄로 다시 셈해 견준다. 한자는 이름 자료로 만든다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeThai, type ThaiDayKey } from "@crossfate/engines";
import { axisNames, luckyItems, thaiDayNames, thaiHouseName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { numbersOf } from "../../../guides/__tests__/examples/ja-example";
import { birthIn, PERSON, writtenIn } from "./person";

const NOW = new Date("2026-12-28T00:00:00Z");
const page = writtenIn("ja", "thai");
const paragraphs = page.text.split("\n");
const [night, dawn, colors] = page.answers;

const thai = (time: string | null = PERSON.time, date?: string) => computeThai(birthIn("ja", { time, ...(date === undefined ? {} : { date }) })).raw;
const lucky = (time: string = PERSON.time) => luckyItems(computeAll(birthIn("ja", { time }), NOW), "ja");
const names = (key: ThaiDayKey) => thaiDayNames(key, "ja");
/** 표와 글에 적은 요일 이름이다. 이름 자료의 반각 괄호를 이 쪽의 다른 글처럼 전각으로 바꾼다. */
const dayName = (key: ThaiDayKey) => names(key).name.replace("(", "\uff08").replace(")", "\uff09");
const verdictOf = (time: string, id: string) =>
  crossRead(computeAll(birthIn("ja", { time }), NOW)).verdicts.find(({ axis }) => axis.id === id)!.scores.find(({ system }) => system === "thai")!.score;

describe("ja 태국 점성술 보기", () => {
  it("첫 문단의 날짜와 시각이 보기의 사람이고 요일은 수요일 밤이다", () => {
    const [hour, minute] = PERSON.time.split(":").map(Number);
    expect(numbersOf(paragraphs[0]!)).toEqual([...PERSON.date.split("-").map(Number), hour! - 12, minute, 6, 6]);
    expect(new Date(PERSON.date).getUTCDay()).toBe(3);
    expect(thai().day.key).toBe("wedNight");
    expect(paragraphs[0]).toContain(dayName("wedNight"));
  });

  it("여덟 궁의 표가 엔진과 같다", () => {
    expect(page.tables[0]!.rows.map(([house, day, planet]) => [house!.split("\uff08")[1]!.replace("\uff09", ""), day, planet])).toEqual(
      thai().chart.map(({ house, day }) => [thaiHouseName(house, "ja"), dayName(day.key), names(day.key).planet]),
    );
  });

  it("요일을 채우는 차례가 엔진과 같다", () => {
    const order = thai("12:00", "1995-04-09").chart.map(({ day }) => dayName(day.key).replace("\u66dc\u65e5", ""));
    expect(paragraphs[1]).toContain(order.join("\u3001"));
    const mine = thai().chart;
    expect([mine[1]!.day.key, mine.at(-1)!.day.key]).toEqual(["fri", "thu"]);
  });

  it("재산 궁과 기반 궁을 견준 말이 엔진과 같다", () => {
    const { sri, mula } = thai().byHouse;
    expect([sri.day.key, mula.day.key]).toEqual(["mon", "tue"]);
    expect(sri.day.traits.outward).toBeLessThan(0);
    expect(mula.day.traits.outward).toBe(2);
    expect(verdictOf(PERSON.time, "B2")).toBeLessThan(0);
    for (const { day } of [sri, mula]) expect(paragraphs[2]).toContain(names(day.key).planet);
  });

  it("행운의 것과 피할 색이 엔진과 같다", () => {
    const mine = lucky();
    expect(numbersOf(paragraphs[3]!)).toEqual([mine.number]);
    for (const word of [mine.color, mine.direction, mine.avoidColor]) expect(paragraphs[3]).toContain(word);
    expect(thai().byHouse.kalakini.day.key).toBe("thu");
    expect(names("thu").color).toBe(mine.avoidColor);
  });

  it("같은 날 정오에 태어난 사람과 견준 말이 엔진과 같다", () => {
    const text = paragraphs[4]!;
    const [noon, items] = [thai("12:00"), lucky("12:00")];
    expect(noon.day.key).toBe("wed");
    for (const word of [items.planet, items.color, items.avoidColor, items.direction]) expect(text).toContain(word);
    expect(numbersOf(text)).toEqual([items.number]);
    const seats = (chart: ReturnType<typeof thai>) => [chart.byHouse.sri, chart.byHouse.mula].map(({ day }) => names(day.key).planet);
    const [[wasSri, wasMula], [sri, mula]] = [seats(thai()), seats(noon)];
    expect(text).toContain(`${wasSri}\u306e\u4ee3\u308f\u308a\u306b${sri}`);
    expect(text).toContain(`${wasMula}\u306e\u4ee3\u308f\u308a\u306b${mula}`);
    expect(verdictOf(PERSON.time, "A1")).toBeLessThan(0);
    expect(verdictOf("12:00", "A1")).toBeGreaterThan(0);
    expect(text).toContain(axisNames("A1", "ja").label);
  });
});

describe("ja 태국 점성술 물음", () => {
  it("수요일 밤의 시작과 끝이 엔진과 같다", () => {
    expect(["17:59", "18:00", "23:59"].map((time) => thai(time).day.key)).toEqual(["wed", "wedNight", "wedNight"]);
    expect(["00:00", "05:59", "06:00"].map((time) => thai(time, "1995-04-13").day.key)).toEqual(["wedNight", "wedNight", "thu"]);
    expect(numbersOf(night!)).toEqual([6, 5, 59, 6, 17, 59, 18, 5, 59, 3]);
    expect(thai("03:00").day.key).toBe("tue");
    expect(night).toContain(names("tue").name);
  });

  it("새벽에 태어난 사람은 전날 요일이고 시각을 비우면 달력의 요일이다", () => {
    expect(numbersOf(dawn!)).toEqual([6, 6, 1995, 4, 13, 5, 59, 6, 6]);
    expect(new Date("1995-04-13").getUTCDay()).toBe(4);
    expect(dawn).toContain(names("thu").name);
    expect(thai(null, "1995-04-13").day.key).toBe("thu");
    expect(thai(null).day.key).toBe("wed");
    // 해가 늦게 뜨는 1월의 일요일도 일찍 뜨는 7월의 일요일도 6시에 바뀐다.
    for (const date of ["1995-01-15", "1995-07-16"]) expect([thai("05:59", date).day.key, thai("06:00", date).day.key]).toEqual(["sat", "sun"]);
  });

  it("우리가 쓰는 밤 수요일의 색과 피할 색이 엔진과 같다", () => {
    expect(colors).toContain(names("wedNight").color);
    expect(colors).toContain(names("wedNight").avoidColor);
  });
});
