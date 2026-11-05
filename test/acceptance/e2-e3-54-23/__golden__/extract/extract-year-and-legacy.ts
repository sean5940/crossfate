/**
 * `year-calendar.ko.json`·`year-calendar.en.json`·`legacy-results.json` 을 기준 커밋에서 뽑는다.
 *
 * vitest 시험 파일 꼴이지만 이름에 `.test.` 가 없어 CIC-0002 가 집지 않는다. `extract-vitest.config.ts` 로만 돈다.
 * 기준 worktree 에 같은 상대 경로로 사본을 두고 돌린다. 출력은 이 파일 위치 기준 `../` 에 쓴다.
 *
 * 기준 커밋의 개인 달력 계산은 `yearFortune`·`yearDeepSections` 뿐이다. 달력 칸은 「달마다 흐름」 섹션의 월 문장 열두 줄로 읽는다.
 * 달력 함수에 로캘 인자가 없어 ko·en 파일의 달력 부분은 같다.
 */

import { describe, expect, it } from "vitest";

import { crossRead } from "../../../../../packages/axes/src/index";
import { computeAll } from "../../../../../packages/engines/src/index";
import { thisYearLine } from "../../../../../packages/narrate/src/fortune";
import { buildProfile } from "../../../../../packages/narrate/src/profile";
import { TYPE_KEYS, typeNameFor, typeNames } from "../../../../../packages/narrate/src/typeNames";
import type { Locale } from "../../../../../packages/narrate/src/locale";
import { yearDeepSections, yearFortune } from "../../../../../apps/web/server/fortune-calendar/year-content";
import type { FortunePerson } from "../../../../../apps/web/server/fortune-calendar/person-source";

import { PERSONS, R0, R0_ISO, SOURCE_COMMIT, extractedBy, syntheticFirst14, writeGolden } from "./inputs";

const SCRIPT = "extract-year-and-legacy.ts";
const YEAR = 2026;
const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

/** `person-source.ts` 의 `toPerson` 식을 `server-only` 를 피해 옮겼다. */
function personOf(input: { date: string }, dayStem: string): FortunePerson {
  const [year = 0, month = 1, day = 1] = input.date.split("-").map(Number);
  const dayMaster = STEM_NAMES.indexOf(dayStem);
  expect(dayMaster, `알 수 없는 일간 ${dayStem}`).toBeGreaterThanOrEqual(0);
  return { birth: { year, month, day }, dayMaster: dayMaster as FortunePerson["dayMaster"] };
}

function calendarOf(person: FortunePerson) {
  const sections = yearDeepSections(person, YEAR);
  const monthly = sections.find((section) => section.title === "달마다 흐름");
  expect(monthly, "달마다 흐름 섹션").toBeDefined();
  const lines = (monthly?.body ?? "").split("\n");
  expect(lines).toHaveLength(12);
  return {
    year: YEAR,
    yearLine: yearFortune(person, YEAR),
    sections: sections.map(({ title, body }) => ({ title, body })),
    cells: lines.map((value, i) => ({ date: `${YEAR}-${String(i + 1).padStart(2, "0")}`, value })),
  };
}

describe("골든 뽑기: 올해 운세·달력·옛 결과", () => {
  it("기준 시각이 R0 문자열과 같다", () => {
    expect(R0.toISOString()).toBe(R0_ISO);
  });

  for (const locale of ["ko", "en"] as const satisfies readonly Locale[]) {
    it(`year-calendar.${locale}.json 을 쓴다`, () => {
      const inputs = PERSONS.map(({ label, input }) => {
        const readings = computeAll(input, R0);
        const sentence = thisYearLine(readings, locale);
        expect(sentence.length, `${label} ${locale} 올해 운세 문장`).toBeGreaterThan(0);
        const calendar = calendarOf(personOf(input, readings.saju.raw.dayStem));
        expect(calendar.yearLine.length, `${label} 연 문장`).toBeGreaterThan(0);
        return { label, input, sentence, calendar };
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
