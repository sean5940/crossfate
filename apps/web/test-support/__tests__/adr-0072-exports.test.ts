/**
 * ADR-0072 6절이 정한 공개 이름이 모두 있는지, 값을 정한 상수가 원문과 같은지 확인한다.
 * 이름은 `.planning/epics/newyear-tojeong-ddi/context/TASK-0a.md` 2절 순서로 든다.
 * 셈·글 스텁의 값은 뒤 task 가 채우므로 여기서 고정하지 않는다. 던지지 않는지만 본다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import * as engines from "@crossfate/engines";
import * as narrate from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import * as calendarLunar from "../../../../packages/engines/src/calendar/lunar";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름. */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "packages/engines/src/calendar/lunar.ts",
    [
      "SUPPORTED_YEAR_RANGE",
      "LunarDate",
      "SolarDate",
      "LunarMonthInfo",
      "LUNAR_YEAR_TABLE",
      "solarToLunar",
      "lunarToSolar",
      "lunarMonthDays",
    ],
  ],
  ["packages/engines/src/calendar/ganji.ts", ["Ganji", "yearGanji", "monthGanji", "dayGanji"]],
  [
    "packages/engines/src/newyear/tojeong.ts",
    [
      "CalendarInput",
      "TojeongInput",
      "GuaNumber",
      "GuaBasis",
      "TojeongSubstitution",
      "TojeongError",
      "TojeongResult",
      "TAESE_NUMBER",
      "WOLGEON_NUMBER",
      "ILJIN_NUMBER",
      "ALL_GUA_KEYS",
      "computeTojeongGua",
    ],
  ],
  [
    "packages/engines/src/newyear/ddi.ts",
    [
      "DdiInput",
      "Ddi",
      "SamjaeStage",
      "DdiError",
      "DdiResult",
      "DDI_NAMES",
      "SAMJAE_TABLE",
      "samjaeStage",
      "computeDdi",
    ],
  ],
  [
    "packages/narrate/src/newyear/readings.ts",
    [
      "TojeongReading",
      "TOJEONG_READINGS",
      "DDI_YEAR_READINGS",
      "SAMJAE_STAGE_TEXTS",
      "BASIS_SPLIT_TEXT",
      "TOJEONG_BASIS_TEXT",
      "DDI_BASIS_TEXT",
      "NEWYEAR_DISCLAIMER",
      "NewyearTextError",
      "tojeongReading",
      "ddiYearReading",
      "listNewyearTexts",
    ],
  ],
];

const ENGINE_VALUES = [
  "SUPPORTED_YEAR_RANGE",
  "LUNAR_YEAR_TABLE",
  "lunarMonthDays",
  "yearGanji",
  "monthGanji",
  "dayGanji",
  "TAESE_NUMBER",
  "WOLGEON_NUMBER",
  "ILJIN_NUMBER",
  "ALL_GUA_KEYS",
  "computeTojeongGua",
  "DDI_NAMES",
  "SAMJAE_TABLE",
  "samjaeStage",
  "computeDdi",
];

const NARRATE_VALUES = [
  "TOJEONG_READINGS",
  "DDI_YEAR_READINGS",
  "SAMJAE_STAGE_TEXTS",
  "BASIS_SPLIT_TEXT",
  "TOJEONG_BASIS_TEXT",
  "DDI_BASIS_TEXT",
  "NEWYEAR_DISCLAIMER",
  "tojeongReading",
  "ddiYearReading",
  "listNewyearTexts",
];

/** 선언하며 내보낸 줄과 `export { A } from`·`export type { A } from` 으로 다시 내보낸 줄을 모두 찾는다. */
function hasExport(source: string, name: string): boolean {
  const declared = new RegExp(`^export (?:type|interface|const|function) ${name}\\b`, "m");
  const reexported = new RegExp(`^export (?:type )?\\{[^}]*\\b${name}\\b[^}]*\\}`, "m");
  return declared.test(source) || reexported.test(source);
}

const STEMS = [..."갑을병정무기경신임계"];
const BRANCHES = [..."자축인묘진사오미신유술해"];
const GANJI_LABELS = Array.from({ length: 60 }, (_, i) => `${STEMS[i % 10]}${BRANCHES[i % 12]}`);

describe("ADR-0072 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 가 표의 이름을 모두 내보낸다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter((name) => !hasExport(source, name))).toEqual([]);
  });

  it("엔진 패키지 진입점에서 값 이름을 모두 읽는다", () => {
    expect(ENGINE_VALUES.filter((name) => !(name in engines))).toEqual([]);
  });

  it("서술 패키지 진입점에서 값 이름을 모두 읽는다", () => {
    expect(NARRATE_VALUES.filter((name) => !(name in narrate))).toEqual([]);
  });

  it("음력 변환 셋은 던지지 않는 판을 모듈 경로에서 읽는다", () => {
    const missing = { year: 2027, month: 13, day: 1 };
    expect(calendarLunar.solarToLunar(missing)).toBeNull();
    expect(calendarLunar.lunarToSolar({ ...missing, leap: false })).toBeNull();
    expect(calendarLunar.lunarMonthDays(2027, 13, false)).toBeNull();
  });
});

describe("ADR-0072 가 값을 정한 상수", () => {
  it("지원하는 해는 1940~2030 이다", () => {
    expect(engines.SUPPORTED_YEAR_RANGE).toEqual({ min: 1940, max: 2030 });
  });

  it("괘 키는 상괘 1~8, 중괘 1~6, 하괘 1~3 을 이은 144개이고 겹치지 않는다", () => {
    expect(engines.ALL_GUA_KEYS).toHaveLength(144);
    expect(new Set(engines.ALL_GUA_KEYS).size).toBe(144);
    expect(engines.ALL_GUA_KEYS.filter((key) => !/^[1-8][1-6][1-3]$/.test(key))).toEqual([]);
  });

  it("띠 이름은 쥐부터 돼지까지 지지 순서다", () => {
    expect(engines.DDI_NAMES).toEqual([
      "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지",
    ]);
  });
});

describe("세 수 표", () => {
  // 천간수는 세 표가 같고 지지수만 다르다. 출처는 tojeong.ts 머리 주석에 있다.
  const STEM_NUMBERS = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5];
  const TABLES = [
    ["태세수", engines.TAESE_NUMBER, [11, 13, 10, 10, 13, 9, 9, 13, 12, 12, 13, 11]],
    ["월건수", engines.WOLGEON_NUMBER, [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4]],
    ["일진수", engines.ILJIN_NUMBER, [9, 11, 8, 8, 11, 7, 7, 11, 10, 10, 11, 9]],
  ] as const;

  it.each(TABLES)("%s 의 키는 60 간지이고 값은 양의 정수다", (_name, table) => {
    expect(Object.keys(table).sort()).toEqual([...GANJI_LABELS].sort());
    expect(Object.entries(table).filter(([, value]) => !Number.isInteger(value) || value <= 0)).toEqual([]);
  });

  it.each(TABLES)("%s 의 칸마다 천간수와 지지수를 더한 값이다", (_name, table, branchNumbers) => {
    const summed = GANJI_LABELS.map((label, i) => [label, (STEM_NUMBERS[i % 10] ?? 0) + (branchNumbers[i % 12] ?? 0)]);
    expect(table).toEqual(Object.fromEntries(summed));
  });
});

describe("함수는 던지지 않는다", () => {
  it("셈과 글 조회 함수에 없는 날짜와 없는 괘를 넣어도 결과를 돌려준다", () => {
    const birth = { year: 1990, month: 2, day: 30 };
    expect(engines.computeTojeongGua({ calendar: "solar", birth, targetYear: 2027 }).ok).toBe(false);
    expect(engines.computeDdi({ birth, targetYear: 2027 }).ok).toBe(false);
    expect(narrate.tojeongReading("999").ok).toBe(false);
    expect(narrate.ddiYearReading(0, 2026, "none", false).ok).toBe(false);
  });
});
