// @vitest-environment node
/** 태국어 「ปาจื้อ」 쪽의 보기와 물음에 적은 간지, 십신, 대운, 시각을 방콕으로 다시 셈해 견준다. */
import { branchTenGod, computePillars, computeSajuBirth, daysToTerm, jieEntry, pillarClock } from "@crossfate/engines";
import { branchName, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { SAJU_RULES } from "../../../../../../packages/axes/src/rules/saju";
import { branchElement, stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { tenGod } from "../../../../../../packages/engines/src/saju/tenGods";
import { birthIn, PERSON, writtenIn } from "./person";

const BANGKOK_OFFSET = 420;
const page = writtenIn("th", "saju");
const [letters, luck] = page.tables;
const [twins, startAge, korea] = page.answers;
const raw = computeSajuBirth(birthIn("th")).raw;

const pillar = ({ stem, branch }: { stem: string; branch: string }) => stemName(stem, "th") + branchName(branch, "th");
const named = (name: string | null) => pillar({ stem: name!.charAt(0), branch: name!.charAt(1) });
const dot = (time: string) => time.replace(":", ".");
const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const hourAt = (minute: number) => computePillars(birthIn("th", { time: clock(minute) })).hour;
const luckOf = (gender: "male" | "female") => computeSajuBirth(birthIn("th", { gender })).raw;
/** 나(일간)에게 그 천간이 무엇인지다. */
const godOf = (stem: typeof raw.day.stem) => tenGod(stemElement(raw.day.stem), stemPolarity(raw.day.stem), stemElement(stem), stemPolarity(stem));
const POLARITY = { 양: "หยาง", 음: "หยิน" } as const;
const MONTHS = ["", "", "", "", "เมษายน", "พฤษภาคม"];
const bangkokDay = (at: Date) => {
  const local = new Date(at.getTime() + BANGKOK_OFFSET * 60_000);
  return `${local.getUTCDate()} ${MONTHS[local.getUTCMonth() + 1]}`;
};

describe("태국어 사주 보기", () => {
  it("태어난 때와 네 기둥과 고친 시각이 엔진과 같다", () => {
    const [year, , day] = PERSON.date.split("-").map(Number);
    expect(page.text).toContain(`วันที่ ${day} เมษายน พ.ศ. ${year! + 543} (ค.ศ. ${year}) เวลา ${dot(PERSON.time)} น.`);
    expect(page.text).toContain(`ปี${pillar(raw.year)} เดือน${pillar(raw.month)} วัน${pillar(raw.day)} ยาม${pillar(raw.hour!)}`);
    expect(page.text).toContain(`ลบเวลานาฬิกาออก ${-Math.round(pillarClock(birthIn("th"))!.correctionMinutes)} นาที`);
  });

  it("일간의 이름과 오행과 음양이 엔진과 같다", () => {
    const element = sajuElementName(stemElement(raw.day.stem), "th");
    expect(page.text).toContain(`“${stemName(raw.day.stem, "th")}” ตัวบนของเสาวัน ซึ่งเรียกว่าดิถี เป็นธาตุ${element}ฝ่าย${POLARITY[stemPolarity(raw.day.stem)]}`);
    expect(letters!.caption).toContain(`“${stemName(raw.day.stem, "th")}”`);
  });

  it("나를 뺀 일곱 글자의 오행과 십신이 엔진과 같다", () => {
    const top = (place: string, stem: typeof raw.day.stem) => [`${place} ตัวบน`, `${stemName(stem, "th")} (${sajuElementName(stemElement(stem), "th")})`, tenGodName(godOf(stem), "th")];
    const bottom = (place: string, branch: typeof raw.day.branch) => [`${place} ตัวล่าง`, `${branchName(branch, "th")} (${sajuElementName(branchElement(branch), "th")})`, tenGodName(branchTenGod(raw.day.stem, branch), "th")];
    expect(letters!.rows).toEqual([
      top("ปี", raw.year.stem),
      bottom("ปี", raw.year.branch),
      top("เดือน", raw.month.stem),
      bottom("เดือน", raw.month.branch),
      bottom("วัน", raw.day.branch),
      top("ยาม", raw.hour!.stem),
      bottom("ยาม", raw.hour!.branch),
    ]);
  });

  it("무리의 개수와 불이 없는 것, 돈을 쥐는 쪽으로 읽는 것이 엔진과 같다", () => {
    expect([raw.groups.비겁, raw.groups.관성, raw.groups.인성]).toEqual([2, 2, 2]);
    expect([raw.groups.식상, raw.groups.재성, raw.elements.화]).toEqual([1, 0, 0]);
    expect(page.text).toContain("ฝ่ายเพื่อน อำนาจ และอุปถัมภ์อย่างละสองตัว");
    expect([godOf("병"), godOf("정")]).toEqual(["정재", "편재"]);
    expect(SAJU_RULES.B2!(raw).score).toBeLessThan(0);
    expect(raw.groups.인성).toBeGreaterThan(raw.groups.식상);
    expect(page.text).toContain("ข้อนี้จึงเอนไปทางเก็บ การจับคู่เทียบแบบนี้ CROSSFATE กำหนดเอง");
  });

  it("대운 첫 셋과 나아가는 쪽이 엔진과 같다", () => {
    const [male, female] = [luckOf("male"), luckOf("female")];
    const cell = (step: NonNullable<typeof male.luck>[number]) => `${pillar(step.pillar)} อายุ ${step.fromAge}–${step.toAge}`;
    expect(luck!.rows).toEqual([0, 1, 2].map((i) => [`ช่วงที่ ${i + 1}`, cell(male.luck![i]!), cell(female.luck![i]!)]));
    expect([male.luckDirection, female.luckDirection]).toEqual(["backward", "forward"]);
    expect(page.text).toContain(`ปี${stemName(raw.year.stem, "th")}ซึ่งเป็นปี${POLARITY[stemPolarity(raw.year.stem)]} ถ้าเป็นผู้ชายจะนับถอยหลัง`);
  });
});

describe("태국어 사주 물음", () => {
  it("시주가 이어지는 시계 시각이 엔진과 같다", () => {
    const born = Number(PERSON.time.slice(0, 2)) * 60 + Number(PERSON.time.slice(3));
    let [from, to] = [born, born];
    while (hourAt(from - 1) === hourAt(born)) from -= 1;
    while (hourAt(to + 1) === hourAt(born)) to += 1;
    expect(twins).toContain(`ยาม${branchName(raw.hour!.branch, "th")}คือช่วงหนึ่งทุ่มถึงสามทุ่ม`);
    expect(from - 19 * 60).toBe(18);
    expect(twins).toContain(`${dot(clock(from))} ถึง ${dot(clock(to))} น.`);
    expect(twins).toContain(`เกิด ${dot(clock(from - 1))} น. เสายามของคนพี่จะเป็น${named(hourAt(from - 1))}`);
  });

  it("절기까지의 날수와 시작하는 나이가 엔진과 같다", () => {
    const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
    const [forward, back] = [daysToTerm(year, month, day, 1, BANGKOK_OFFSET), daysToTerm(year, month, day, -1, BANGKOK_OFFSET)];
    expect(startAge).toContain(`ลี่เซี่ย วันเริ่มฤดูร้อน ${bangkokDay(jieEntry(year, "ipha").at)} ได้ ${forward} วัน จึงเริ่มเมื่ออายุ ${luckOf("female").luck![0]!.fromAge} ปี`);
    expect(startAge).toContain(`วันเช็งเม้ง ${bangkokDay(jieEntry(year, "cheongmyeong").at)} ได้ ${back} วัน`);
    expect(startAge).toContain(`จึงเริ่มเมื่ออายุ ${luckOf("male").luck![0]!.fromAge} ปี`);
    expect([Math.round(forward / 3), Math.round(back / 3), back % 3 === 0]).toEqual([8, 2, false]);
  });

  it("날은 고친 시각의 자정에 바뀐다", () => {
    const dayAt = (date: string, time: string) => computePillars(birthIn("th", { date, time })).day;
    expect(dayAt(PERSON.date, "23:30")).toBe(dayAt(PERSON.date, "12:00"));
    expect(dayAt("1995-04-13", "00:17")).toBe(dayAt(PERSON.date, "12:00"));
    expect(dayAt("1995-04-13", "00:18")).toBe(dayAt("1995-04-13", "12:00"));
    expect(korea).toContain("ขึ้นวันใหม่ตอนเที่ยงคืนของเวลาที่ปรับแล้ว");
  });
});
