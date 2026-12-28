// @vitest-environment node
/** 영어 수비학 해설의 합과 답과 해가 바뀌는 때를 엔진으로 다시 얻어 견준다. */
import { computeNumerology, computeNumerologyBirth } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { NUMEROLOGY_RULES } from "../../../../../../packages/axes/src/rules/numerology";
import enNames from "../../../../../../packages/narrate/src/locales/en/names.json";
import { offsetAt } from "@/lib/geo/zone";
import { personalYearNumber } from "@/server/fortune-calendar/calendar-math";
import { kstYear } from "@/server/fortune-calendar/kst-period";

import { birthIn, CITIES, PERSON, writtenIn } from "./person";

const { tables, text, answers } = writtenIn("en", "numerology");
const rows = tables[0]!.rows;
const NUMBERS: Readonly<Record<string, { keyword: string }>> = enNames.numbers;

const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const { lifePath, birthday } = computeNumerologyBirth(birthIn("en")).raw;
const yearNumber = (of: number) => personalYearNumber({ year, month, day }, of);

/** 「4+1+… = 31, 3+1」 꼴을 앞에서부터 셈한다. 적은 합이 틀리면 던진다. */
function solve(written: string): number {
  const steps = written.split(", ").map((step) => step.split(" = "));
  return steps.reduce((before, [terms, total], at) => {
    const digits = terms!.split("+").map(Number);
    if (at > 0 && digits.join("") !== String(before)) throw new Error(`앞의 합과 이어지지 않는다: ${written}`);
    const sum = digits.reduce((a, b) => a + b, 0);
    if (total !== undefined && Number(total) !== sum) throw new Error(`합이 틀렸다: ${written}`);
    return sum;
  }, 0);
}
const firstTerms = (written: string) => written.split(" = ")[0]!;
/** 자릿수를 더해 한 자리로 줄인다. 도중의 11, 22, 33 은 그대로 둔다. */
function reduced(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = [...String(n)].reduce((sum, digit) => sum + Number(digit), 0);
  return n;
}

describe("영어 수비학 해설의 보기", () => {
  it("네 줄의 합과 답이 엔진과 같다", () => {
    expect(rows.map(([, sum]) => solve(sum!))).toEqual([lifePath.n, birthday.n, yearNumber(2026), yearNumber(2027)]);
    expect(rows.map((row) => Number(row[2]))).toEqual([lifePath.n, birthday.n, yearNumber(2026), yearNumber(2027)]);
    const perYear = (of: number) => [month, day, of].map(reduced).join("+");
    expect(rows.map(([, sum]) => firstTerms(sum!))).toEqual([[...`${month}${day}${year}`].join("+"), [...`${day}`].join("+"), perYear(2026), perYear(2027)]);
    expect(text).toContain(`April is ${reduced(month)}, the ${day}th is ${reduced(day)}, 2026 is ${reduced(2026)} and 2027 is ${reduced(2027)}.`);
    expect(rows.slice(2).map(([name]) => name)).toEqual(["Personal Year for 2026", "Personal Year for 2027"]);
  });

  it("시각과 도시를 바꿔도 답이 같다", () => {
    for (const input of [birthIn("en", { time: null }), birthIn("th", { time: "03:00" })]) expect(computeNumerologyBirth(input).raw).toEqual(computeNumerologyBirth(birthIn("en")).raw);
  });

  it("월을 먼저 쓰든 일을 먼저 쓰든 숫자가 같다", () => {
    const [monthFirst, dayFirst] = [`${month}/${day}/${year}`, `${day}/${month}/${year}`];
    expect(text).toContain(`${monthFirst} and ${dayFirst} hold the same digits`);
    expect([...monthFirst].toSorted()).toEqual([...dayFirst].toSorted());
  });

  it("두 수의 뜻과 무게가 화면과 판정 규칙과 같다", () => {
    expect(text).toContain(`${lifePath.n} is ${NUMBERS[lifePath.n]!.keyword}, and ${birthday.n} is ${NUMBERS[birthday.n]!.keyword}`);
    const share = (lifeTrait: number, giftTrait: number) => {
      const raw = computeNumerologyBirth(birthIn("en")).raw;
      const withTrait = (from: typeof raw.lifePath, outward: number) => ({ ...from, traits: { ...from.traits, outward } });
      return NUMEROLOGY_RULES.A1!({ ...raw, lifePath: withTrait(raw.lifePath, lifeTrait), birthday: withTrait(raw.birthday, giftTrait) }).score;
    };
    expect([share(3, 0), share(0, 3)]).toEqual([2, 1]);
  });

  it("개인년은 해마다 하나씩 오르고 태어난 해와 상관없다", () => {
    expect([2026, 2027, 2028].map(yearNumber)).toEqual([8, 9, 1]);
    expect(text).toContain("8, then 9, then back to 1 in 2028");
    for (let born = 1940; born <= 2020; born += 1) expect(personalYearNumber({ year: born, month, day }, 2026)).toBe(yearNumber(2026));
  });
});

describe("영어 수비학 해설의 물음", () => {
  it("뉴욕에서 12월 31일 오전 10시에 개인년이 바뀐다", () => {
    const turn = Date.parse("2027-01-01T00:00:00+09:00");
    expect([turn - 1, turn].map((ms) => kstYear(new Date(ms)))).toEqual([2026, 2027]);
    expect([turn - 1, turn].map((ms) => computeNumerology(birthIn("en"), new Date(ms)).raw.personalYear.number.n)).toEqual([yearNumber(2026), yearNumber(2027)]);
    const local = new Date(turn + offsetAt(CITIES.en.tz, turn) * 60_000);
    expect(local.toISOString().slice(0, 16)).toBe("2026-12-31T10:00");
    expect(answers[0]).toContain("turns over at 10 AM on December 31");
  });

  it("생일에 바꾸는 규칙의 날짜와 수가 보기와 같다", () => {
    expect(answers[0]).toContain(`wouldn't enter Year ${yearNumber(2027)} until April ${day}, 2027`);
    expect(answers[0]).toContain(`would still show ${yearNumber(2026)} when we show ${yearNumber(2027)}`);
  });
});
