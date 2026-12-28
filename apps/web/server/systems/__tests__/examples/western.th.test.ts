// @vitest-environment node
/** 태국어 「โหราศาสตร์ตะวันตก」 쪽의 각도, 별자리, 바뀌는 날을 방콕 하늘로 다시 셈해 견준다. */
import { computeWestern } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { WESTERN_RULES } from "../../../../../../packages/axes/src/rules/western";
import names from "../../../../../../packages/narrate/src/locales/th/names.json";
import guides from "../../../../i18n/th/systems.json";
import { birthIn, PERSON, writtenIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const page = writtenIn("th", "western");
const [cusp, serpent, thaiSign] = page.answers;
const sky = (date: string, time: string | null, lang: "th" | "en" = "th") => computeWestern(birthIn(lang, { date, time })).raw;
const raw = sky(PERSON.date, PERSON.time);
const sign = ({ sign: { index } }: { sign: { index: number } }) => signName(index, "th");
const bare = (name: string) => name.replace("ราศี", "");
const sunOn = (date: string, time: string, lang?: "th" | "en") => sign(sky(date, time, lang).sun);
/** 그날 안에 해가 `into` 로 넘어가는지 본다. */
const enters = (date: string, into: string, lang?: "th" | "en") => sunOn(date, "00:00", lang) !== into && sunOn(date, "23:59", lang) === into;

describe("태국어 서양 점성술 보기", () => {
  it("보기의 날은 송끄란 하루 전이다", () => {
    const [year, , day] = PERSON.date.split("-").map(Number);
    expect(page.text).toContain(`หนึ่งวันก่อนสงกรานต์ พ.ศ. ${year! + 543} (${day} เมษายน ค.ศ. ${year}) เวลา ${PERSON.time.replace(":", ".")} น.`);
    expect(day! + 1).toBe(13);
  });

  it("각도와 별자리가 엔진과 같다", () => {
    const row = (name: string, body: { longitude: number; sign: { index: number } }) => [name, `${Math.floor(body.longitude)}°`, sign(body)];
    expect(page.tables[0]!.rows).toEqual([row("ดวงอาทิตย์", raw.sun), row("ดวงจันทร์", raw.moon), row("ลัคนา", raw.asc!)]);
  });

  it("30으로 나눠 별자리를 찾는 셈이 엔진과 같다", () => {
    const degrees = Math.floor(raw.moon.longitude);
    const [passed, rest] = [Math.floor(degrees / 30), degrees % 30];
    expect(page.text).toContain(`ดวงจันทร์ที่ ${degrees}° หารแล้วได้ ${passed} เหลือเศษ ${rest}`);
    expect(page.text).toContain(`เข้ามาในราศีที่หกได้ ${rest}° ถ้านับ${bare(signName(0, "th"))}เป็นราศีที่หนึ่ง ราศีที่หกคือ${bare(signName(passed, "th"))}`);
    expect([passed, raw.moon.sign.index]).toEqual([5, 5]);
  });

  it("달이 같은 별자리에 머문 날과 30분 이른 상승궁이 엔진과 같다", () => {
    const moon = (date: string, time: string | null) => bare(sign(sky(date, time).moon));
    const here = bare(sign(raw.moon));
    expect(page.text).toContain(`ราศี${here}ตั้งแต่คืนวันที่ 11 ถึงหลังเที่ยงคืนเข้าวันที่ 14 เมษายน`);
    expect([moon("1995-04-11", "18:00"), moon("1995-04-11", "23:00")]).toEqual(["สิงห์", here]);
    expect([moon("1995-04-14", "00:30"), moon("1995-04-14", "03:00")]).toEqual([here, "ตุลย์"]);
    expect([moon(PERSON.date, "00:00"), moon(PERSON.date, null), moon(PERSON.date, "23:59")]).toEqual([here, here, here]);
    expect(sky(PERSON.date, null).asc).toBeNull();
    expect(page.text).toContain(`เกิดเร็วขึ้น 30 นาที ลัคนาก็เป็น${sign(sky(PERSON.date, "18:50").asc!)}แล้ว ไม่ใช่${bare(sign(raw.asc!))}`);
  });

  it("셋의 원소와 움직임, 달만 보는 항목이 엔진과 같다", () => {
    const bodies = [raw.sun, raw.moon, raw.asc!];
    const elements = bodies.map((body) => names.westernElements[body.sign.element].replace("ธาตุ", ""));
    // 괄호 안은 같은 쪽 「잘 보는 것」이 세 갈래를 부르는 말이다.
    const plain = { 활동: "เริ่มต้น", 고정: "รักษาไว้", 변통: "เปลี่ยนแปลง" } as const;
    const modes = bodies.map((body) => `${names.westernModes[body.sign.mode]} (${plain[body.sign.mode]})`);
    expect(page.text).toContain(`คือ${elements[0]} ${elements[1]} และ${elements[2]} และเป็น${modes[0]} ${modes[1]} และ${modes[2]} ตามลำดับ`);
    const strengths = guides.find(({ slug }) => slug === "western")!.strengths.join(" ");
    expect(strengths).toContain(`สามแบบ คือ${plain.활동} ${plain.고정} และ${plain.변통}`);
    expect(WESTERN_RULES.C4!(raw).basis).toMatchObject({ parts: [{ body: "moon" }] });
    expect(WESTERN_RULES.A1!(raw).basis).toMatchObject({ parts: [{ body: "sun" }, { body: "moon" }, { body: "asc" }] });
  });
});

describe("태국어 서양 점성술 물음", () => {
  it("별자리가 바뀌는 날이 엔진과 같다", () => {
    const [aries, taurus] = [signName(0, "th"), signName(1, "th")];
    expect(cusp).toContain(`เข้า${aries}วันที่ 21 มีนาคมใน ค.ศ. 1995 แต่ปี 1996 เข้าวันที่ 20`);
    expect([enters("1995-03-21", aries), enters("1996-03-20", aries)]).toEqual([true, true]);
    expect(cusp).toContain(`ปี 1996 ดวงอาทิตย์เข้า${taurus}วันที่ 20 เมษายนตามเวลากรุงเทพฯ แต่ที่นิวยอร์กยังเป็นวันที่ 19`);
    expect([enters("1996-04-20", taurus), enters("1996-04-19", taurus, "en")]).toEqual([true, true]);
  });

  it("십일월 말부터 십이월 중순까지는 어느 해나 궁수자리다", () => {
    const archer = signName(8, "th");
    expect(serpent).toContain(`ยังเป็น${archer}`);
    for (const year of [1960, 1995, 2026]) expect([sunOn(`${year}-11-28`, "00:00"), sunOn(`${year}-12-18`, "23:59")]).toEqual([archer, archer]);
  });

  it("보기의 날은 별 기준으로 아직 물고기자리다", () => {
    expect(thaiSign).toContain(`แบบตะวันตกเป็น${sign(raw.sun)} แต่แบบไทยยังเป็น${signName(11, "th")}`);
    // 두 기준의 어긋남은 요즘 23도를 넘는다. 23도만 빼도 양자리 앞이다.
    expect(raw.sun.longitude - 23).toBeLessThan(0);
    expect(thaiSign).toContain(`เข้า${signName(0, "th")}ราววันที่ 21 มีนาคม`);
    expect(enters("1995-03-21", signName(0, "th"))).toBe(true);
  });
});
