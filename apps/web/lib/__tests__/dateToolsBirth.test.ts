import { computeManseTable } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import {
  DATE_TOOL_BIRTH_STORAGE_KEY,
  checkBirthDraft,
  readStoredBirth,
  storeBirth,
  type DateToolBirthDraft,
} from "../date-tools/birth";
import { koreanOnlyPath } from "../date-tools/entries";
import { parseBirthFields } from "../parse";

const TODAY = "2027-01-15";
const BUSAN = "KR|1838524|부산광역시|35.102|129.03|Asia/Seoul";
const EMPTY: DateToolBirthDraft = { year: "", month: "", day: "", time: "", place: "", gender: "" };

function check(over: Partial<DateToolBirthDraft>) {
  return checkBirthDraft({ ...EMPTY, ...over }, TODAY);
}

describe("출생 입력 검사", () => {
  it.each([
    [{}, "empty", "year"],
    [{ year: "1990", day: "3" }, "empty", "month"],
    [{ year: "1990", month: "2" }, "empty", "day"],
    [{ year: " ", month: "2", day: "30" }, "empty", "year"],
    [{ year: "1990", month: "2", day: "30" }, "invalid_date", "day"],
    [{ year: "1990", month: "13", day: "1" }, "invalid_date", "day"],
    [{ year: "1990", month: "0", day: "1" }, "invalid_date", "day"],
    [{ year: "1990", month: "일", day: "1" }, "invalid_date", "day"],
    // 없는 날짜이면서 오늘보다 늦으면 없는 날짜가 먼저다.
    [{ year: "2027", month: "2", day: "30" }, "invalid_date", "day"],
    [{ year: "2027", month: "1", day: "16" }, "future", "year"],
    [{ year: "12027", month: "1", day: "1" }, "future", "year"],
  ] as const)("%j 는 %s 이고 고칠 칸은 %s 다", (over, error, field) => {
    expect(check(over)).toEqual({ ok: false, error, field });
  });

  it("오늘 태어난 날짜는 통과한다", () => {
    expect(check({ year: "2027", month: "1", day: "15" })).toMatchObject({ ok: true, input: { date: TODAY } });
  });

  it.each(["1899", "90"])("계산할 수 없는 해 %s 는 통과시키고 엔진이 판정한다", (year) => {
    const checked = check({ year, month: "12", day: "31" });
    if (!checked.ok) throw new Error(checked.error);
    expect(computeManseTable(checked.input)).toEqual({ ok: false, error: "out_of_range" });
  });

  // 같은 사람이 개인 결과와 만세력에서 다른 기둥을 보면 안 된다.
  it.each([
    ["", undefined],
    [BUSAN, { country: "KR", city: "1838524", name: "부산광역시", lat: "35.102", lon: "129.03", tz: "Asia/Seoul" }],
    [
      "US|5128581|New York City|40.71427|-74.00597|America/New_York",
      { country: "US", city: "5128581", name: "New York City", lat: "40.71427", lon: "-74.00597", tz: "America/New_York" },
    ],
  ])("출생지 %j 는 개인 결과 폼과 같은 계산 입력이 된다", (place, fields) => {
    const checked = check({ year: "1987", month: "7", day: "5", time: "0930", place, gender: "male" });
    expect(checked).toEqual(
      parseBirthFields({ date: "19870705", time: "0930", unknownTime: false, gender: "male", place: fields }),
    );
    expect(checked.ok).toBe(true);
  });

  it("비운 시각과 성별은 계산 입력에 넣지 않는다", () => {
    const checked = check({ year: "1990", month: "5", day: "7" });
    if (!checked.ok) throw new Error(checked.error);
    expect(checked.input).not.toHaveProperty("time");
    expect(checked.input).not.toHaveProperty("gender");
  });
});

describe("이어 쓰는 출생 입력", () => {
  const DRAFT: DateToolBirthDraft = { year: "1965", month: "3", day: "21", time: "1400", place: BUSAN, gender: "female" };
  const reading = (value: string | null) => ({ getItem: () => value });

  it("저장한 값을 그대로 돌려받는다", () => {
    const stored = new Map<string, string>();
    storeBirth({ setItem: (key, value) => void stored.set(key, value) }, DRAFT);
    expect([...stored.keys()]).toEqual([DATE_TOOL_BIRTH_STORAGE_KEY]);
    expect(readStoredBirth({ getItem: (key) => stored.get(key) ?? null })).toEqual(DRAFT);
  });

  it.each([
    null,
    "",
    "{",
    "null",
    "[]",
    "3",
    JSON.stringify({ ...DRAFT, day: 21 }),
    JSON.stringify({ ...DRAFT, gender: "other" }),
    JSON.stringify({ year: "1965" }),
  ])("꼴이 틀린 값 %j 는 null 이다", (value) => {
    expect(readStoredBirth(reading(value))).toBeNull();
  });

  it("저장소가 없거나 막혀도 예외를 던지지 않는다", () => {
    const blocked = () => {
      throw new DOMException("막힘", "SecurityError");
    };
    expect(readStoredBirth(null)).toBeNull();
    expect(readStoredBirth({ getItem: blocked })).toBeNull();
    expect(() => storeBirth(null, DRAFT)).not.toThrow();
    expect(() => storeBirth({ setItem: blocked }, DRAFT)).not.toThrow();
  });
});

describe("한국어 전용 주소", () => {
  it("접두어 없는 세 주소와 손 없는 날 쪽만 참이다", () => {
    for (const path of ["/manse", "/iljin", "/taekil", "/manse/", "/taekil/sonnal", "/taekil/sonnal/", "/taekil/sonnal/2027-01", "/taekil/sonnal/2031-01"]) expect(koreanOnlyPath(path), path).toBe(true);
    for (const path of ["/", "/birth", "/ko/manse", "/en/manse", "/manse/x", "/manses", "/taekil/sonnals", "/en/taekil/sonnal", ""]) {
      expect(koreanOnlyPath(path), path).toBe(false);
    }
  });
});
