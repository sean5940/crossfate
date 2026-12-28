// @vitest-environment node
/** 태국어 「โหราศาสตร์ไทย」 쪽의 여덟 자리, 색, 방향, 시각 경계를 엔진에서 다시 얻어 견준다. */
import { computeThai } from "@crossfate/engines";
import { thaiDayNames, thaiHouseName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { THAI_RULES } from "../../../../../../packages/axes/src/rules/thai";
import { TAKSA_CYCLE } from "../../../../../../packages/engines/src/thai/data";
import { birthIn, PERSON, writtenIn } from "./person";

const page = writtenIn("th", "thai");
const [night, dawn, color, order] = page.answers;
const raw = computeThai(birthIn("th")).raw;
const noon = computeThai(birthIn("th", { time: "12:00" })).raw;
const day = (key: string) => thaiDayNames(key as (typeof TAKSA_CYCLE)[number], "th");
const dayOf = (date: string, time: string | null) => computeThai(birthIn("th", { date, time })).raw.day.key;
/** 바퀴의 차례에 적은 짧은 이름이다. 라후는 별의 이름으로 부른다. */
const short = (key: string) => (key === "wedNight" ? day(key).planet.replace("พระ", "") : day(key).name.replace("วัน", "").replace(" (กลางวัน)", ""));

describe("태국어 태국 점성술 보기", () => {
  it("태어난 때와 요일이 엔진과 같다", () => {
    const [year, , date] = PERSON.date.split("-").map(Number);
    expect(page.text).toContain(`วันที่ ${date} เมษายน พ.ศ. ${raw.buddhistYear} เวลา ${PERSON.time.replace(":", ".")} น.`);
    expect(raw.buddhistYear).toBe(year! + 543);
    expect(raw.day.key).toBe("wedNight");
    expect(page.text).toContain(`เกิดพุธกลางคืน มี${day(raw.day.key).planet}เป็นดาวประจำวัน`);
  });

  it("여덟 자리에 앉은 요일과 별이 엔진과 같다", () => {
    expect(page.tables[0]!.rows).toEqual(raw.chart.map(({ house, day: { key } }) => [thaiHouseName(house, "th"), day(key).name, day(key).planet]));
  });

  it("자리를 채우는 차례가 엔진과 같다", () => {
    expect(page.text).toContain(`คือ${TAKSA_CYCLE.map(short).join(" ")} ถึงศุกร์แล้ววนกลับมาที่อาทิตย์`);
    expect(raw.chart.slice(0, 3).map(({ day: { key } }) => short(key))).toEqual(["ราหู", "ศุกร์", "อาทิตย์"]);
  });

  it("돈이 모이는 쪽으로 읽는 까닭이 엔진과 같다", () => {
    const { sri, mula } = raw.byHouse;
    expect(page.text).toContain(`${day(sri.day.key).planet}ที่ศรีและ${day(mula.day.key).planet}ที่มูละ`);
    expect(page.text).toContain(`${day(mula.day.key).planet}มีพลังส่งออกสู่ภายนอกมากกว่า${day(sri.day.key).planet}`);
    expect(mula.day.traits.outward).toBeGreaterThan(sri.day.traits.outward);
    expect(THAI_RULES.B2!(raw).score).toBeLessThan(0);
  });

  it("피할 색, 방향, 수가 엔진과 같다", () => {
    const names = day(raw.day.key);
    const kalakini = day(raw.byHouse.kalakini.day.key);
    expect(names.avoidColor).toBe(kalakini.color);
    expect(page.text).toContain(`สีที่ควรเลี่ยงคือสี${names.avoidColor} เพราะ${kalakini.name.replace("วัน", "")}ตกกาลกิณี และสี${kalakini.color}เป็นสีของ${kalakini.name}`);
    expect(page.text).toContain(`${names.direction}เป็นทิศของ${names.planet}`);
    expect(page.text).toContain(`เลขมงคล ${raw.day.luckyNumber} คือกำลังพระเคราะห์ของ${names.planet} ไม่ใช่เลข 8 `);
    // 여덟은 이레의 번호 1~7 다음에 라후가 받는 번호다. 엔진의 행운의 수와 다르다.
    expect([raw.day.luckyNumber, TAKSA_CYCLE.length]).toEqual([12, 8]);
  });

  it("낮에 태어났을 때 달라지는 자리가 엔진과 같다", () => {
    const at = (house: keyof typeof noon.byHouse) => `${thaiHouseName(house, "th")}เป็น${day(noon.byHouse[house].day.key).planet}`;
    expect(page.text).toContain(`${at("boriwan")} ${at("sri")} ${at("mula")} และ${at("kalakini")}`);
    expect(raw.chart.filter(({ day: { key } }, i) => key === noon.chart[i]!.day.key)).toEqual([]);
  });
});

describe("태국어 태국 점성술 물음", () => {
  it("밤 수요일의 시작과 끝, 시각을 모를 때가 엔진과 같다", () => {
    expect(night).toContain("ตั้งแต่ 18.00 น. ของวันพุธถึง 05.59 น. ของวันพฤหัสบดี");
    expect([dayOf("1995-04-12", "17:59"), dayOf("1995-04-12", "18:00")]).toEqual(["wed", "wedNight"]);
    expect([dayOf("1995-04-13", "05:59"), dayOf("1995-04-13", "06:00")]).toEqual(["wedNight", "thu"]);
    expect([dayOf("1995-12-20", "18:00"), dayOf("1995-06-21", "18:00")]).toEqual(["wedNight", "wedNight"]);
    expect(dayOf("1995-04-12", null)).toBe("wed");
    expect(night).toContain("เราจะนับเป็นพุธกลางวัน");
  });

  it("새벽에 태어난 사람의 요일이 엔진과 같다", () => {
    expect([dayOf("1995-04-13", "02:00"), dayOf("1995-04-12", "03:00")]).toEqual(["wedNight", "tue"]);
    expect(dawn).toMatch(/^นับเป็นพุธกลางคืน /);
    expect(dawn).toContain("CROSSFATE จึงใช้ 06.00 น. เป็นเวลาขึ้นวันใหม่ของทุกวัน");
    // 1995-04-09 는 일요일이다. 이레 모두 오전 6시에 요일이 바뀐다.
    const week = ["09", "10", "11", "12", "13", "14", "15"].map((date) => `1995-04-${date}`);
    expect(week.map((date) => dayOf(date, "06:00"))).toEqual(["sun", "mon", "tue", "wed", "thu", "fri", "sat"]);
    expect(week.map((date) => dayOf(date, "05:59"))).toEqual(["sat", "sun", "mon", "tue", "wedNight", "thu", "fri"]);
    expect(dawn).toContain(`คนที่เกิดวันพุธตอนตีสามจึงยังเป็นคน${day("tue").name}`);
  });

  it("밤 수요일의 색이 엔진과 같다", () => {
    expect(color).toContain(`CROSSFATE กำหนดให้เป็นสี${day("wedNight").color}`);
  });

  it("바퀴의 차례와 방향이 엔진과 같다", () => {
    const calendar = ["sun", "mon", "tue", "wed", "thu", "fri", "sat", "wedNight"];
    expect(order).toContain(`เรียงเป็น ${TAKSA_CYCLE.map((key) => calendar.indexOf(key) + 1).join(" ")}`);
    const at = (key: string, word: string) => `${day(key).planet}${word}${day(key).direction}`;
    for (const words of [at("sun", "ที่"), at("mon", "ที่"), at("fri", "ทาง"), at("sat", "ประจำ"), at("wed", "ที่")]) expect(order).toContain(words);
    const seat = TAKSA_CYCLE.indexOf("wedNight");
    expect(order).toContain(`พระราหูอยู่ระหว่าง${day(TAKSA_CYCLE[seat - 1]!).planet}กับ${day(TAKSA_CYCLE[seat + 1]!).planet}`);
    expect(TAKSA_CYCLE.indexOf("sat")).toBe(TAKSA_CYCLE.indexOf("wed") + 1);
  });
});
