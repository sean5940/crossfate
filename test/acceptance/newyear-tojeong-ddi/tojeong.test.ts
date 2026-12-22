// @vitest-environment node
/**
 * 토정비결 괘 셈의 인수 시험(TC-newyear-tojeong-ddi-001~003).
 * 기대값은 `fixtures/newyear-reference.ts` 의 공개 기준값과 손셈에서만 온다.
 */
import { describe, expect, it, vi } from "vitest";

import { ALL_GUA_KEYS, computeTojeongGua } from "../../../packages/engines/src/index";
import type { TojeongInput, TojeongResult } from "../../../packages/engines/src/index";
import {
  LEAP_MONTH_SAMPLES,
  MISSING_DAY_30_SAMPLE,
  MISSING_LUNAR_BIRTHS,
  TOJEONG_REFERENCE_SAMPLES,
} from "./fixtures/newyear-reference";
import type { TojeongReferenceSample, Ymd } from "./fixtures/newyear-reference";
import { fromDayNumber, toDayNumber } from "./support/calendar-days";

vi.setConfig({ testTimeout: 60_000 });

type OkResult = Extract<TojeongResult, { ok: true }>;

const solar = ([year, month, day]: Ymd) => ({ year, month, day });
const lunar = ([year, month, day]: Ymd, leap = false) => ({ year, month, day, leap });
const solarInput = (birth: Ymd, targetYear = 2027): TojeongInput => ({ calendar: "solar", birth: solar(birth), targetYear });
const lunarInput = (birth: Ymd, leap = false, targetYear = 2027): TojeongInput => ({
  calendar: "lunar",
  birth: lunar(birth, leap),
  targetYear,
});

const inputOf = (sample: TojeongReferenceSample): TojeongInput =>
  sample.calendar === "solar"
    ? solarInput(sample.solarBirth, sample.targetYear)
    : lunarInput(sample.lunarBirth, false, sample.targetYear);

/** 던지지 않는지 보고 같은 호출의 반환 값을 돌려준다. */
function callWithoutThrow(name: string, input: TojeongInput): TojeongResult {
  expect(() => computeTojeongGua(input), `${name}: 던지지 않는다`).not.toThrow();
  return computeTojeongGua(input);
}

function expectOk(name: string, result: TojeongResult): OkResult {
  expect(result, `${name}: ok`).toMatchObject({ ok: true });
  return result as OkResult;
}

/** 나머지가 0 이면 나누는 수를 쓴다(PRD 2절). */
const remainder = (sum: number, divisor: number) => sum % divisor || divisor;

/** 결과를 고정값과 같은 칸으로 편다. 오류 결과는 그대로 둬 어긋난 칸으로 보이게 한다. */
function flattenResult(result: TojeongResult): Record<string, unknown> {
  if (!result.ok) return { ...result };
  const { gua, basis } = result;
  return {
    ok: true,
    upper: gua.upper,
    middle: gua.middle,
    lower: gua.lower,
    key: gua.key,
    koreanAge: basis.koreanAge,
    lunarYear: basis.lunarBirth.year,
    lunarMonth: basis.lunarBirth.month,
    lunarDay: basis.lunarBirth.day,
    lunarLeap: basis.lunarBirth.leap,
    convertedFromSolar: basis.convertedFromSolar,
    taeseGanji: basis.taese.ganji.label,
    taeseNumber: basis.taese.number,
    wolgeonGanji: basis.wolgeon.ganji.label,
    wolgeonNumber: basis.wolgeon.number,
    iljinGanji: basis.iljin.ganji.label,
    iljinNumber: basis.iljin.number,
    iljinYear: basis.iljin.solarDate.year,
    iljinMonth: basis.iljin.solarDate.month,
    iljinDay: basis.iljin.solarDate.day,
    birthMonthDays: basis.birthMonthDays,
    birthDay: basis.birthDay,
  };
}

function flattenSample(sample: TojeongReferenceSample): Record<string, unknown> {
  return {
    ok: true,
    upper: sample.gua[0],
    middle: sample.gua[1],
    lower: sample.gua[2],
    key: sample.key,
    koreanAge: sample.koreanAge,
    lunarYear: sample.lunarBirth[0],
    lunarMonth: sample.lunarBirth[1],
    lunarDay: sample.lunarBirth[2],
    lunarLeap: false,
    convertedFromSolar: sample.calendar === "solar",
    taeseGanji: sample.taese.label,
    taeseNumber: sample.taese.number,
    wolgeonGanji: sample.month.label,
    wolgeonNumber: sample.month.number,
    iljinGanji: sample.iljin.label,
    iljinNumber: sample.iljin.number,
    iljinYear: sample.iljin.solarDate[0],
    iljinMonth: sample.iljin.solarDate[1],
    iljinDay: sample.iljin.solarDate[2],
    birthMonthDays: sample.month.days,
    birthDay: sample.lunarBirth[2],
  };
}

/** 셈 근거에서 비었거나 정수가 아닌 칸을 모은다. */
function brokenBasisFields(value: unknown, path = "basis"): string[] {
  if (value === null || value === undefined) return [`${path} 가 비었다`];
  if (typeof value === "number") return Number.isInteger(value) ? [] : [`${path} 가 정수가 아니다(${value})`];
  if (typeof value === "string") return value === "" ? [`${path} 가 빈 문자열이다`] : [];
  if (typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => brokenBasisFields(child, `${path}.${key}`));
  }
  return [];
}

/** 셈 근거에 있어야 하는 칸. 칸 자체가 빠진 결과를 `brokenBasisFields` 가 놓치지 않게 따로 본다. */
const BASIS_FIELDS = [
  "koreanAge",
  "lunarBirth",
  "convertedFromSolar",
  "taese",
  "wolgeon",
  "iljin",
  "birthMonthDays",
  "birthDay",
];

describe("토정비결 괘 셈", () => {
  it("TC-newyear-tojeong-ddi-001 기준 표본 30개 이상의 괘 번호와 셈 근거가 손으로 셈한 고정값과 표본마다 모두 같다", () => {
    const samples = TOJEONG_REFERENCE_SAMPLES;
    const count = (matches: (sample: TojeongReferenceSample) => boolean) => samples.filter(matches).length;

    // 표본이 테스트 계획의 전제를 모두 담는지 먼저 본다.
    expect(samples.length).toBeGreaterThanOrEqual(30);
    expect(count((s) => s.name.startsWith("세계일보 공개 예시"))).toBe(1);
    expect(count((s) => s.calendar === "solar")).toBeGreaterThanOrEqual(10);
    expect(count((s) => s.calendar === "lunar")).toBeGreaterThanOrEqual(10);
    expect(count((s) => s.month.days === 30)).toBeGreaterThanOrEqual(5);
    expect(count((s) => s.month.days === 29)).toBeGreaterThanOrEqual(5);
    expect(count((s) => (s.koreanAge + s.taese.number) % 8 === 0)).toBeGreaterThanOrEqual(1);
    expect(count((s) => (s.month.days + s.month.number) % 6 === 0)).toBeGreaterThanOrEqual(1);
    expect(count((s) => (s.lunarBirth[2] + s.iljin.number) % 3 === 0)).toBeGreaterThanOrEqual(1);
    expect(count((s) => s.targetYear === 2027)).toBeGreaterThan(samples.length / 2);
    expect(count((s) => s.targetYear !== 2027)).toBeGreaterThanOrEqual(2);

    // 고정값의 셈 근거로 괘를 다시 셈해 손셈 오류를 잡는다.
    for (const sample of samples) {
      const recomputed = [
        remainder(sample.koreanAge + sample.taese.number, 8),
        remainder(sample.month.days + sample.month.number, 6),
        remainder(sample.lunarBirth[2] + sample.iljin.number, 3),
      ];
      expect(recomputed, `${sample.name}: 다시 셈한 괘`).toEqual([...sample.gua]);
      expect(sample.key, `${sample.name}: 괘 키`).toBe(recomputed.join(""));
      expect(sample.koreanAge, `${sample.name}: 세는 나이`).toBe(sample.targetYear - sample.lunarBirth[0] + 1);
    }

    const mismatches = samples.flatMap((sample) => {
      const actual = flattenResult(callWithoutThrow(sample.name, inputOf(sample)));
      return Object.entries(flattenSample(sample))
        .filter(([field, expected]) => actual[field] !== expected)
        .map(([field, expected]) => `${sample.name} / ${field}: 기대 ${String(expected)}, 실제 ${String(actual[field])}`);
    });
    expect(mismatches).toEqual([]);
  });

  it("TC-newyear-tojeong-ddi-002 출생일 2,000개 이상을 2027 로 두 번씩 셈하면 결과가 글자까지 같고 괘가 늘 144괘 안이며 셈 근거 칸이 비지 않는다", () => {
    const solarBirths: TojeongInput[] = [];
    const lastDay = toDayNumber({ year: 2026, month: 12, day: 31 });
    for (let day = toDayNumber({ year: 1941, month: 1, day: 1 }); day <= lastDay; day += 27) {
      solarBirths.push({ calendar: "solar", birth: fromDayNumber(day), targetYear: 2027 });
    }

    const lunarCombinations: Ymd[] = [];
    for (let year = 1941; year <= 2026; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (let day = 1; day <= 29; day += 1) lunarCombinations.push([year, month, day]);
      }
    }
    const lunarBirths = lunarCombinations.filter((_, index) => index % 29 === 0).map((birth) => lunarInput(birth));

    expect(lunarCombinations).toHaveLength(29_928);
    expect(lunarBirths).toHaveLength(1_032);
    expect(solarBirths.length + lunarBirths.length).toBeGreaterThanOrEqual(2_000);

    const everyKey = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((upper) =>
      [1, 2, 3, 4, 5, 6].flatMap((middle) => [1, 2, 3].map((lower) => `${upper}${middle}${lower}`)),
    );
    expect(ALL_GUA_KEYS).toHaveLength(144);
    expect(new Set(ALL_GUA_KEYS).size).toBe(144);
    expect([...ALL_GUA_KEYS].sort()).toEqual([...everyKey].sort());

    const keys = new Set(ALL_GUA_KEYS);
    const inRange = (value: number, max: number) => Number.isInteger(value) && value >= 1 && value <= max;
    const problems = [...solarBirths, ...lunarBirths].flatMap((input) => {
      const name = JSON.stringify(input);
      const first = computeTojeongGua(input);
      const second = computeTojeongGua(input);
      const found: string[] = [];
      if (JSON.stringify(first) !== JSON.stringify(second)) found.push("두 번 셈한 결과가 다르다");
      if (!first.ok) return [...found, `오류 ${first.error}`].map((problem) => `${name}: ${problem}`);
      const { upper, middle, lower, key } = first.gua;
      if (!inRange(upper, 8) || !inRange(middle, 6) || !inRange(lower, 3)) found.push("괘 숫자가 범위 밖이다");
      if (key !== `${upper}${middle}${lower}` || !keys.has(key)) found.push(`괘 키가 틀렸다(${key})`);
      found.push(...BASIS_FIELDS.filter((field) => !(field in first.basis)).map((field) => `basis.${field} 가 없다`));
      found.push(...brokenBasisFields(first.basis));
      return found.map((problem) => `${name}: ${problem}`);
    });
    expect(problems.length, problems.slice(0, 10).join("\n")).toBe(0);
  });

  it("TC-newyear-tojeong-ddi-003 윤달 출생·없는 30일·없는 날짜·늦은 출생·범위 밖 해에 예외 없이 대신 쓴 값 표지나 입력 오류 표지가 나온다", () => {
    // (가) 윤달 출생은 같은 번호의 평달로 셈한다.
    for (const sample of LEAP_MONTH_SAMPLES) {
      for (const input of [lunarInput(sample.lunarBirth, true), solarInput(sample.solarBirth)]) {
        const name = `${sample.name}(${input.calendar})`;
        const result = expectOk(name, callWithoutThrow(name, input));
        expect(result.substitutions, name).toContainEqual({ kind: "leap_month_as_regular", month: sample.lunarBirth[1] });
        expect(result.basis.birthMonthDays, name).toBe(sample.regularMonthDays);
      }
    }

    // (나) 보려는 해에 없는 30일은 29일로 셈한다.
    const missing = MISSING_DAY_30_SAMPLE;
    for (const input of [lunarInput(missing.lunarBirth), solarInput(missing.solarBirth)]) {
      const name = `${missing.name}(${input.calendar})`;
      const result = expectOk(name, callWithoutThrow(name, input));
      expect(result.substitutions, name).toContainEqual({
        kind: "missing_day_as_last_day",
        month: missing.lunarBirth[1],
        from: 30,
        to: 29,
      });
      expect(result.basis.iljin.solarDate, name).toEqual(solar(missing.iljin.solarDate));
      expect(result.basis.iljin.ganji.label, name).toBe(missing.iljin.label);
      expect(result.basis.iljin.number, name).toBe(missing.iljin.number);
      expect(result.gua.lower, name).toBe(missing.lower);
    }

    // (다)~(마) 오류 표지만 나오고 괘 칸은 없다.
    const errors: readonly (readonly [name: string, input: TojeongInput, error: string])[] = [
      ["양력 2월 30일", solarInput([1990, 2, 30]), "invalid_date"],
      ["음력 13월 1일", lunarInput([1990, 13, 1]), "invalid_date"],
      ["작은달의 30일", lunarInput(MISSING_LUNAR_BIRTHS.day30OfSmallMonth), "invalid_date"],
      ["그해에 없는 윤달", lunarInput(MISSING_LUNAR_BIRTHS.leapMonthNotInYear, true), "invalid_date"],
      ["양력 달 0", solarInput([1990, 0, 5]), "invalid_date"],
      ["양력 날 0", solarInput([1990, 5, 0]), "invalid_date"],
      ["음력 달 0", lunarInput([1990, 0, 5]), "invalid_date"],
      ["음력 날 0", lunarInput([1990, 5, 0]), "invalid_date"],
      ["보려는 해보다 늦은 양력 출생", solarInput([2028, 3, 1]), "birth_after_target"],
      ["보려는 해보다 늦은 음력 출생", lunarInput([2028, 1, 1]), "birth_after_target"],
      ["보려는 해 2031", solarInput([1990, 5, 5], 2031), "year_out_of_range"],
      ["보려는 해 1939", solarInput([1990, 5, 5], 1939), "year_out_of_range"],
      ["출생 해 1930", solarInput([1930, 5, 5]), "year_out_of_range"],
    ];
    for (const [name, input, error] of errors) {
      const result = callWithoutThrow(name, input);
      expect(result, name).toEqual({ ok: false, error });
      expect("gua" in result, `${name}: 괘 칸`).toBe(false);
    }

    // 대신 쓴 값이 없는 표본은 빈 배열이다.
    const plain = TOJEONG_REFERENCE_SAMPLES[0]!;
    expect(expectOk(plain.name, callWithoutThrow(plain.name, inputOf(plain))).substitutions).toEqual([]);
  });
});
