// @vitest-environment node
/** 태국어 「เลขศาสตร์」 쪽의 덧셈과 답, 해가 바뀌는 때를 엔진으로 다시 셈해 견준다. */
import { computeNumerology, computeNumerologyBirth } from "@crossfate/engines";
import { axisNames } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { NUMEROLOGY_RULES } from "../../../../../../packages/axes/src/rules/numerology";
import { reduceNumber } from "../../../../../../packages/engines/src/numerology/index";
import names from "../../../../../../packages/narrate/src/locales/th/names.json";
import { personalYearNumber } from "../../../fortune-calendar/calendar-math";
import { birthIn, PERSON, writtenIn } from "./person";

const page = writtenIn("th", "numerology");
const [, change] = page.answers;
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const raw = computeNumerologyBirth(birthIn("th")).raw;
const digits = (value: number) => [...String(value)].map(Number);
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const plus = (values: readonly number[]) => values.join("+");
const yearNumber = (of: number) => personalYearNumber({ year, month, day }, of);
const parts = (of: number) => [reduceNumber(month), reduceNumber(day), reduceNumber(sum(digits(of)))];
const keyword = (n: number) => (names.numbers as Record<string, { keyword: string }>)[String(n)]!.keyword;

describe("태국어 수비학 보기", () => {
  it("날짜가 보기의 사람이다", () => {
    expect(page.text).toContain(`${day} เมษายน ค.ศ. ${year}`);
    expect(page.tables[0]!.caption).toContain(`${day} เมษายน ค.ศ. ${year}`);
    expect(computeNumerologyBirth(birthIn("th", { time: null })).raw.lifePath.n).toBe(raw.lifePath.n);
  });

  it("표의 덧셈과 답이 엔진과 같다", () => {
    const all = [year, month, day].flatMap(digits);
    const [now, next] = [parts(2026), parts(2027)];
    expect(page.tables[0]!.rows).toEqual([
      ["เลขชีวิต", `${plus(all)} = ${sum(all)}, ${plus(digits(sum(all)))}`, String(raw.lifePath.n)],
      ["เลขพรสวรรค์", plus(digits(day)), String(raw.birthday.n)],
      ["เลขประจำปี 2026", plus(now), String(yearNumber(2026))],
      ["เลขประจำปี 2027", `${plus(next)} = ${sum(next)}, ${plus(digits(sum(next)))}`, String(yearNumber(2027))],
    ]);
  });

  it("해마다의 수가 하나씩 나아가고 2028년에 1로 돌아온다", () => {
    expect([2026, 2027, 2028, 2029].map(yearNumber)).toEqual([8, 9, 1, 2]);
    expect(page.text).toContain(`พอเลย ${yearNumber(2027)} ในปี 2027 ปี 2028 ก็กลับไปเป็น ${yearNumber(2028)}`);
    expect(page.text).toContain(`${reduceNumber(month)} คือเดือนเกิด ${reduceNumber(day)} คือวันที่ ${day} ที่ทอนแล้ว`);
    expect(page.text).toContain(`ปี 2027 ทอนได้ ${parts(2027)[2]}`);
  });

  it("수에 붙인 말과 생명수의 두 배 무게가 엔진과 같다", () => {
    expect(page.text).toContain(`เลข ${raw.lifePath.n} ว่า “${keyword(raw.lifePath.n)}” และเลข ${raw.birthday.n} ว่า “${keyword(raw.birthday.n)}”`);
    const [life, gift] = [raw.lifePath.traits.outward, raw.birthday.traits.outward];
    expect(page.text).toContain(`${axisNames("A1", "th").label} เลข ${raw.lifePath.n} เอนไปทางอยู่คนเดียว เลข ${raw.birthday.n} เอนไปทางเจอคน`);
    expect([Math.sign(life), Math.sign(gift)]).toEqual([-1, 1]);
    // 똑같은 무게로 섞으면 1이 나온다. 두 배 무게라야 0이다.
    expect([Math.round((life + gift) / 2), Math.round((life * 2 + gift) / 3), NUMEROLOGY_RULES.A1!(raw).score]).toEqual([1, 0, 0]);
  });

  it("불기로 더하면 다른 답이 나온다", () => {
    const buddhist = year + 543;
    const all = [buddhist, month, day].flatMap(digits);
    expect(page.text).toContain(`ถ้าเอา ${buddhist} มารวม จะเป็น ${plus(all)} = ${sum(all)} แล้ว ${plus(digits(sum(all)))} ได้ ${reduceNumber(sum(all))}`);
    expect(reduceNumber(sum(all))).not.toBe(raw.lifePath.n);
  });
});

describe("태국어 수비학 물음", () => {
  it("올해의 수는 방콕의 12월 31일 밤 10시에 바뀐다", () => {
    const at = (iso: string) => computeNumerology(birthIn("th"), new Date(iso)).raw.personalYear.number.n;
    expect([at("2026-12-31T21:59:59+07:00"), at("2026-12-31T22:00:00+07:00")]).toEqual([yearNumber(2026), yearNumber(2027)]);
    expect(change).toContain("เปลี่ยนตั้งแต่ 22.00 น. ของวันที่ 31 ธันวาคม");
    expect(change).toContain(`อยู่กับเลข ${yearNumber(2026)} ไปจนถึง ${day - 1} เมษายน 2027 แล้วจึงเป็น ${yearNumber(2027)}`);
  });

  it("11과 22와 33에서는 줄이기를 멈춘다", () => {
    expect([11, 22, 33].map(reduceNumber)).toEqual([11, 22, 33]);
  });
});
