// @vitest-environment node
// 번체 태국 점성술 해설의 요일·별·색·시각을 엔진을 다시 돌려 견준다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeThai, THAI_DAY_START_HOUR, type TaksaHouseKey, type ThaiDayKey } from "@crossfate/engines";
import { luckyItems, thaiDayNames, thaiHouseName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { COMMA, numbersOf } from "@/server/guides/__tests__/examples/zh-hant-example";

import { birthIn, PERSON, writtenIn } from "./person";

const L = "zh-hant";
const NOW = new Date("2026-12-28T00:00:00Z");
const { tables, text, answers } = writtenIn(L, "thai");
const paragraphs = text.split("\n");
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const [hour, minute] = PERSON.time.split(":").map(Number) as [number, number];

const thai = (date: string, time: string | null) => computeThai(birthIn(L, { date, time })).raw;
const names = (key: ThaiDayKey) => thaiDayNames(key, L);
const mine = thai(PERSON.date, PERSON.time);
const afternoon = thai(PERSON.date, "14:00");
const at = (raw: typeof mine, house: TaksaHouseKey) => names(raw.byHouse[house].day.key);
/** 앞의 두 글자(요일이라는 말)를 뗀 이름이다. */
const short = (key: ThaiDayKey) => names(key).name.slice(2);
/** 낮과 밤을 가르지 않고 부르는 수요일이다. */
const wednesday = names("wed").name.slice(0, 3);

/** 글에 이 낱말들이 이 차례로 나오는지 본다. */
function inOrder(where: string, words: readonly string[]) {
  let from = 0;
  for (const word of words) {
    const found = where.indexOf(word, from);
    expect(found, `${word} 가 차례대로 없다`).toBeGreaterThanOrEqual(0);
    from = found + word.length;
  }
}

describe("zh-hant thai 의 보기", () => {
  it("태어난 요일과 수호성이 엔진과 같다", () => {
    expect(mine.day.key).toBe("wedNight");
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour - 12, minute, 6]);
    inOrder(paragraphs[0]!, [names(mine.day.key).name, names(mine.day.key).planet]);
  });

  it("여덟 자리의 이름은 결과 화면과 같고 요일과 별은 엔진과 같다", () => {
    expect(tables[0]!.rows.map((row) => row[0]!.normalize("NFKC").split("(")[0])).toEqual(mine.chart.map(({ house }) => thaiHouseName(house, L)));
    // 넷째 물음은 피하는 자리를 표의 줄 머리 그대로 부른다.
    expect(answers[3]).toContain(tables[0]!.rows[mine.chart.findIndex(({ house }) => house === "kalakini")]![0]);
    expect(tables[0]!.rows.map((row) => row.slice(1))).toEqual(mine.chart.map(({ day: one }) => [names(one.key).name, names(one.key).planet]));
  });

  it("자리를 채우는 차례가 엔진과 같다", () => {
    const fromSunday = thai("1995-04-09", "12:00").chart.map(({ day: one }) => one.key);
    expect([fromSunday[0], fromSunday.at(-1)]).toEqual(["sun", "fri"]);
    expect(paragraphs[1]).toContain(fromSunday.map(short).join(COMMA));
    expect(numbersOf(paragraphs[1]!)).toEqual([]);
    inOrder(paragraphs[1]!, [names(mine.chart[1]!.day.key).name, names("thu").name]);
  });

  it("재물과 기반 자리의 별과 치우침이 엔진과 같다", () => {
    inOrder(paragraphs[2]!, [at(mine, "sri").planet, at(mine, "mula").planet]);
    expect(mine.byHouse.sri.day.traits.outward).toBeLessThan(0);
    expect(mine.byHouse.mula.day.traits.outward).toBeGreaterThan(0);
    const b2 = crossRead(computeAll(birthIn(L), NOW)).verdicts.find((one) => one.axis.id === "B2")!;
    expect(b2.scores.find((one) => one.system === "thai")!.score).toBeLessThan(0);
  });

  it("색과 방위와 수가 결과 화면의 값과 같다", () => {
    const lucky = luckyItems(computeAll(birthIn(L), NOW), L);
    expect(numbersOf(paragraphs[3]!)).toEqual([lucky.number]);
    inOrder(paragraphs[3]!, [lucky.color, lucky.direction, lucky.planet, lucky.avoidColor, at(mine, "kalakini").name, lucky.avoidColor]);
    expect(at(mine, "kalakini").color).toBe(lucky.avoidColor);
  });

  it("같은 날 오후 두 시에 태어난 사람의 값이 엔진과 같다", () => {
    expect(numbersOf(paragraphs[4]!)).toEqual([2]);
    inOrder(paragraphs[4]!, [
      names(afternoon.day.key).name,
      names(afternoon.day.key).planet,
      at(mine, "sri").planet,
      at(afternoon, "sri").planet,
      at(mine, "kalakini").name,
      at(afternoon, "kalakini").name,
      names(mine.day.key).avoidColor,
      names(afternoon.day.key).avoidColor,
    ]);
    expect(mine.chart.every((one, i) => one.day.key !== afternoon.chart[i]!.day.key)).toBe(true);
    expect(paragraphs).toHaveLength(5);
  });
});

describe("zh-hant thai 의 물음", () => {
  it("밤 수요일이 시작하고 끝나는 시각이 엔진과 같다", () => {
    expect(numbersOf(answers[0]!)).toEqual([6, THAI_DAY_START_HOUR, 6, 0, 17, 59, 18, 0, 5, 59]);
    const keys = [
      ["1995-04-12", "06:00"],
      ["1995-04-12", "17:59"],
      ["1995-04-12", "18:00"],
      ["1995-04-13", "05:59"],
      ["1995-04-13", "06:00"],
    ].map(([date, time]) => thai(date!, time!).day.key);
    expect(keys).toEqual(["wed", "wed", "wedNight", "wedNight", "thu"]);
  });

  it("새벽에 태어난 사람의 요일이 엔진과 같다", () => {
    expect(numbersOf(answers[1]!)).toEqual([THAI_DAY_START_HOUR, year, month, day, 3, day + 1, 5, 59, THAI_DAY_START_HOUR, THAI_DAY_START_HOUR]);
    inOrder(answers[1]!, [
      wednesday,
      names(thai(PERSON.date, "03:00").day.key).name,
      names(thai("1995-04-13", "05:59").day.key).name,
      names(thai("1995-04-13", "06:00").day.key).name,
      wednesday,
    ]);
    expect(thai(PERSON.date, null).day.key).toBe("wed");
    // 여름과 겨울 모두 같은 6시에 날이 바뀐다.
    for (const date of ["1995-06-22", "1995-12-22"]) expect(thai(date, "05:59").day.key).not.toBe(thai(date, "06:00").day.key);
  });

  it("우리가 쓰는 밤 수요일의 색과 피할 색이 엔진과 같다", () => {
    inOrder(answers[2]!, [names("wedNight").color, names("wedNight").avoidColor]);
    expect(numbersOf(answers[2]!)).toEqual([]);
  });

  it("논문의 해 말고 다른 숫자가 없다", () => {
    expect(numbersOf(answers[3]!)).toEqual([2002]);
  });
});
