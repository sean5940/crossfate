/**
 * `year-calendar.ko.json`·`year-calendar.en.json`·`legacy-results.json` 을 기준 커밋에서 뽑는다.
 *
 * vitest 시험 파일 꼴이지만 이름에 `.test.` 가 없어 CIC-0002 가 집지 않는다. `extract-vitest.config.ts` 로만 돈다.
 * 기준 worktree 에 같은 상대 경로로 사본을 두고 돌린다. 출력은 이 파일 위치 기준 `../` 에 쓴다.
 *
 * 운세 달력은 테스트 계획 1절 「운세 달력 묶음」 대로 뽑는다. 칸 이름은 `YearCalendarSnapshot` 과 같다.
 * - `yearText`: 그 커밋 엔진이 기준 시각 R0 로 낸 올해 운세 문장(`thisYearLine(computeAll(input, R0), locale)`, 옛 골든 `sentence` 와 같은 식).
 * - `week`: `kstWeekKey(R0)`.
 * - `weeklyLine`·`days`: ADR-0005 `weeklyLine(computeWeeklyBasis(pair, week))` 와 그 `days`.
 *   `pair` 는 `{ a: 그 입력, b: 짝 입력 }` 이고 짝은 입력이 P3 이면 P1, 아니면 P3 이다.
 * 주간 계산 함수에 로캘 인자가 없어 ko·en 파일의 `week`·`weeklyLine`·`days` 는 같다.
 * 사람(`FortunePerson`)은 `person-source.ts` 의 `toPerson` 식을 `server-only` 를 피해 옮겼다.
 */

import { describe, expect, it } from "vitest";

import { crossRead } from "../../../../../packages/axes/src/index";
import { computeAll, computeSaju } from "../../../../../packages/engines/src/index";
import type { BirthInput } from "../../../../../packages/engines/src/index";
import { thisYearLine } from "../../../../../packages/narrate/src/fortune";
import { buildProfile } from "../../../../../packages/narrate/src/profile";
import { TYPE_KEYS, typeNameFor, typeNames } from "../../../../../packages/narrate/src/typeNames";
import type { Locale } from "../../../../../packages/narrate/src/locale";
import { kstWeekKey } from "../../../../../apps/web/server/fortune-calendar/kst-period";
import type { FortunePair, FortunePerson } from "../../../../../apps/web/server/fortune-calendar/person-source";
import { computeWeeklyBasis } from "../../../../../apps/web/server/fortune-calendar/weekly-basis";
import { weeklyLine } from "../../../../../apps/web/server/fortune-calendar/weekly-content";

import { PERSONS, R0, R0_ISO, SOURCE_COMMIT, extractedBy, syntheticFirst14, writeGolden } from "./inputs";

const SCRIPT = "extract-year-and-legacy.ts";
const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

/** `person-source.ts` 의 `toPerson` 식을 `server-only` 를 피해 옮겼다. 일간은 기준 시각과 상관없다. */
function personOf(input: BirthInput): FortunePerson {
  const [year = 0, month = 1, day = 1] = input.date.split("-").map(Number);
  const dayStem = computeSaju(input, R0).raw.dayStem;
  const dayMaster = STEM_NAMES.indexOf(dayStem);
  expect(dayMaster, `알 수 없는 일간 ${dayStem}`).toBeGreaterThanOrEqual(0);
  return { birth: { year, month, day }, dayMaster: dayMaster as FortunePerson["dayMaster"] };
}

/** 1절 「운세 달력 묶음」 의 짝이다. 입력이 P3 이면 P1, 아니면 P3. */
function partnerOf(label: string): { label: string; input: BirthInput } {
  const partnerLabel = label === "P3" ? "P1" : "P3";
  const partner = PERSONS.find((person) => person.label === partnerLabel);
  expect(partner, `짝 ${partnerLabel}`).toBeDefined();
  return { label: partnerLabel, input: partner?.input ?? { date: "" } };
}

describe("골든 뽑기: 올해 운세·달력·옛 결과", () => {
  it("기준 시각이 R0 문자열과 같다", () => {
    expect(R0.toISOString()).toBe(R0_ISO);
  });

  for (const locale of ["ko", "en"] as const satisfies readonly Locale[]) {
    it(`year-calendar.${locale}.json 을 쓴다`, () => {
      const week = kstWeekKey(R0);
      const inputs = PERSONS.map(({ label, input }) => {
        const yearText = thisYearLine(computeAll(input, R0), locale);
        expect(yearText.length, `${label} ${locale} 올해 운세 문장`).toBeGreaterThan(0);
        const partner = partnerOf(label);
        const pair: FortunePair = { a: personOf(input), b: personOf(partner.input) };
        const basis = computeWeeklyBasis(pair, week);
        const line = weeklyLine(basis);
        expect(line.length, `${label} 주간 한 줄`).toBeGreaterThan(0);
        expect(basis.days, `${label} 날별 값`).toHaveLength(7);
        return { label, input, pair_with: partner.label, yearText, week, weeklyLine: line, days: basis.days };
      });

      expect(inputs.map((row) => row.label)).toEqual(["P1", "P2", "P3", "P4", "P5", "P6"]);

      writeGolden(`year-calendar.${locale}.json`, {
        source_commit: SOURCE_COMMIT,
        extracted_by: extractedBy(SCRIPT),
        reference_time: R0_ISO,
        locale,
        inputs,
      });
    });
  }

  it("legacy-results.json 을 쓴다", () => {
    const koNames = typeNames("ko");
    const all = [...PERSONS.map(({ input }) => input), ...syntheticFirst14()];
    expect(all).toHaveLength(20);

    const rows = all.map((input, i) => {
      const cross = crossRead(computeAll(input, R0));
      const profile = buildProfile(cross, undefined, "ko");
      // 기준 커밋은 한국어 다섯 방향 키를 밖으로 내지 않는다. 그림 파일이 키마다 하나라 그림으로 거꾸로 찾는다.
      const keys = TYPE_KEYS.filter((key) => koNames[key]?.art === profile.typeArt);
      expect(keys, `${input.date} 그림 ${profile.typeArt} 에 맞는 유형 키`).toHaveLength(1);
      const typeKey = keys[0] ?? "";
      expect(typeNameFor(typeKey, cross.splits.length, "ko").name).toBe(profile.typeName);
      return {
        id: `legacy-${String(i + 1).padStart(2, "0")}`,
        input,
        createdAt: "2026-09-06T00:00:00.000Z",
        before: { typeKey, typeName: profile.typeName, typeCode: profile.typeKey },
      };
    });

    expect(rows).toHaveLength(20);
    expect(rows.filter((row) => row.input.gender !== undefined).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.input.gender === undefined).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.input.time === undefined).length).toBeGreaterThan(0);
    expect(new Set(rows.map((row) => row.id)).size).toBe(20);

    writeGolden("legacy-results.json", {
      source_commit: SOURCE_COMMIT,
      extracted_by: extractedBy(SCRIPT),
      rows,
    });
  });
});
